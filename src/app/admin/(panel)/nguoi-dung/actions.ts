"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";

const roleSchema = z.enum(["admin", "editor"]);

function adminClientOrError() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("NO_SERVICE_ROLE");
  }
  return createAdminClient();
}

const noKey = { ok: false as const, message: "Thiếu SUPABASE_SERVICE_ROLE_KEY trên Netlify nên chưa quản lý được người dùng." };

/** Mời người dùng mới qua email; họ bấm link trong email để đặt mật khẩu. */
export async function inviteUserAction(input: { email: string; fullName: string; role: string }): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const parsed = z
      .object({
        email: z.email({ error: "Email chưa đúng" }).trim().toLowerCase(),
        fullName: z.string().trim().min(2, { error: "Nhập họ tên" }).max(80),
        role: roleSchema,
      })
      .safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    let admin;
    try {
      admin = adminClientOrError();
    } catch {
      return noKey;
    }
    const { email, fullName, role } = parsed.data;
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName },
      redirectTo: `${siteUrl}/admin/dat-lai-mat-khau`,
    });
    if (error) {
      if (error.code === "email_exists" || /already/i.test(error.message)) return { ok: false, message: "Email này đã có tài khoản." };
      if (/rate limit/i.test(error.message)) return { ok: false, message: "Supabase đang giới hạn số email gửi đi. Thử lại sau hoặc cấu hình SMTP Gmail." };
      throw error;
    }
    const uid = data.user.id;
    // Vai trò nằm ở app_metadata (người dùng không tự sửa được) + profile để RLS nhận ra
    await admin.auth.admin.updateUserById(uid, { app_metadata: { role } });
    const { error: pe } = await admin.from("profiles").upsert({ id: uid, full_name: fullName, role }, { onConflict: "id" });
    if (pe) throw pe;
    await logActivity(session.userId, "invite", "user", uid);
    revalidatePath("/admin/nguoi-dung");
    return { ok: true, message: `Đã gửi lời mời tới ${email}.` };
  });
}

export async function setUserRoleAction(userId: string, role: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const v = z.object({ userId: z.uuid(), role: roleSchema }).parse({ userId, role });
    if (v.userId === session.userId) return { ok: false, message: "Không tự đổi vai trò của chính mình." };
    let admin;
    try {
      admin = adminClientOrError();
    } catch {
      return noKey;
    }
    await admin.auth.admin.updateUserById(v.userId, { app_metadata: { role: v.role } });
    const { error } = await admin.from("profiles").upsert({ id: v.userId, role: v.role }, { onConflict: "id" });
    if (error) throw error;
    await logActivity(session.userId, "role", "user", v.userId);
    revalidatePath("/admin/nguoi-dung");
    return { ok: true, message: "Đã đổi vai trò." };
  });
}

/** Khoá / mở khoá đăng nhập (Supabase ban). Không khoá được chính mình. */
export async function setUserLockedAction(userId: string, locked: boolean): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const id = z.uuid().parse(userId);
    if (id === session.userId) return { ok: false, message: "Không tự khoá tài khoản của mình." };
    let admin;
    try {
      admin = adminClientOrError();
    } catch {
      return noKey;
    }
    const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: locked ? "876000h" : "none" });
    if (error) throw error;
    await logActivity(session.userId, locked ? "lock" : "unlock", "user", id);
    revalidatePath("/admin/nguoi-dung");
    return { ok: true, message: locked ? "Đã khoá tài khoản." : "Đã mở khoá." };
  });
}
