"use server";

import { redirect } from "next/navigation";
import { forgotSchema, loginSchema, safeAdminPath } from "@/lib/validation/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/request-ip";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";

export type AuthFormState =
  | { error?: string; message?: string; fieldErrors?: Record<string, string>; email?: string }
  | undefined;

const MAX_FAILS_PER_EMAIL_IP = 5;
const MAX_FAILS_PER_IP = 20;

function hasServiceRole() {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

async function checkRateLimit(email: string, ip: string): Promise<string | null> {
  if (!hasServiceRole()) {
    console.warn("[login] Thiếu SUPABASE_SERVICE_ROLE_KEY: chưa bật giới hạn đăng nhập sai");
    return null;
  }
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("login_failures", { p_email: email, p_ip: ip });
  if (error) {
    console.error("[login] Không kiểm tra được giới hạn đăng nhập", error);
    return null;
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  if (row.by_email_ip >= MAX_FAILS_PER_EMAIL_IP || row.by_ip >= MAX_FAILS_PER_IP) {
    const minutes = row.retry_after
      ? Math.max(1, Math.ceil((new Date(row.retry_after).getTime() - Date.now()) / 60000))
      : 15;
    return `Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${minutes} phút.`;
  }
  return null;
}

async function recordAttempt(email: string, ip: string, success: boolean) {
  if (!hasServiceRole()) return;
  const { error } = await createAdminClient().rpc("record_login_attempt", {
    p_email: email,
    p_ip: ip,
    p_success: success,
  });
  if (error) console.error("[login] Không ghi được lần đăng nhập", error);
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured) return { error: "Website chưa được nối với Supabase." };

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, email: String(formData.get("email") ?? "") };
  }
  const { email, password, next } = parsed.data;
  const ip = await getClientIp();

  const limited = await checkRateLimit(email, ip);
  if (limited) return { error: limited, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  await recordAttempt(email, ip, !error);

  if (error || !data.user) {
    if (error?.code === "user_banned") return { error: "Tài khoản đã bị khoá. Liên hệ quản trị viên.", email };
    return { error: "Email hoặc mật khẩu không đúng.", email };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return { error: "Tài khoản này không có quyền vào trang quản trị.", email };
  }

  const target = safeAdminPath(next);
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    redirect(`/admin/xac-thuc-2-lop?next=${encodeURIComponent(target)}`);
  }
  redirect(target);
}

export async function forgotPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured) return { error: "Website chưa được nối với Supabase." };
  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: { email: parsed.error.issues[0].message } };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/admin/dat-lai-mat-khau`,
  });
  if (error) console.error("[forgot] Không gửi được email đặt lại mật khẩu", error);
  // Luôn báo giống nhau để không lộ email nào có tài khoản
  return {
    message: "Nếu email có tài khoản quản trị, bạn sẽ nhận được đường link đặt lại mật khẩu trong vài phút.",
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
