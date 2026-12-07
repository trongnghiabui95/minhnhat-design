/**
 * Tạo (hoặc cập nhật) tài khoản admin đầu tiên từ biến môi trường.
 *   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FULL_NAME (tuỳ chọn)
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Chạy: npm run seed:admin   (đọc .env.local)
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Thiếu biến môi trường ${name} (xem .env.example)`);
    process.exit(1);
  }
  return v;
}

async function main() {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = required("SUPABASE_SERVICE_ROLE_KEY");
  const email = required("ADMIN_EMAIL").trim().toLowerCase();
  const password = required("ADMIN_PASSWORD");
  const fullName = process.env.ADMIN_FULL_NAME || "Quản trị viên";

  if (password.length < 10) {
    console.error("ADMIN_PASSWORD cần ít nhất 10 ký tự.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // Tìm người dùng sẵn có theo email
  let userId: string | undefined;
  for (let page = 1; !userId; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (data.users.length < 200) break;
  }

  if (userId) {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password,
      app_metadata: { role: "admin" },
      user_metadata: { full_name: fullName },
    });
    if (error) throw error;
    console.log(`Đã cập nhật tài khoản ${email}`);
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "admin" }, // trigger handle_new_user tạo profile với role này
      user_metadata: { full_name: fullName },
    });
    if (error) throw error;
    userId = data.user.id;
    console.log(`Đã tạo tài khoản ${email}`);
  }

  // Đảm bảo profile là admin (kể cả khi user tạo trước lúc có trigger)
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: userId, full_name: fullName, role: "admin" }, { onConflict: "id" });
  if (profileError) throw profileError;

  console.log("Xong: tài khoản có vai trò admin.");
}

main().catch((err) => {
  console.error("Lỗi:", err.message ?? err);
  process.exit(1);
});
