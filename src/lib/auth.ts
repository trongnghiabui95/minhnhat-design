import "server-only";

import { cache } from "react";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly code: "unauthenticated" | "forbidden" | "mfa",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export interface StaffSession {
  userId: string;
  email: string | null;
  profile: Pick<Profile, "id" | "full_name" | "role" | "avatar_url">;
}

/** Đọc người dùng + profile của request hiện tại (cache trong 1 request). */
export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  const supabase = await createClient();
  // getClaims() xác minh JWT tại chỗ bằng khoá công khai (ES256) của dự án, không gọi máy chủ Auth
  // như getUser(): bớt một lượt đi Mỹ ↔ Singapore cho mỗi trang/thao tác admin.
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) return null;
  const userId = claims.sub;

  const [{ data: aal }, { data: profile }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.from("profiles").select("id, full_name, role, avatar_url").eq("id", userId).maybeSingle(),
  ]);
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") return null;
  if (!profile) return null;
  return { userId, email: typeof claims.email === "string" ? claims.email : null, profile };
});

const allowed = (role: UserRole, need: UserRole) => (need === "editor" ? role === "admin" || role === "editor" : role === "admin");

/**
 * Dùng trong MỌI server action của admin.
 * requireRole("editor"): admin hoặc editor; requireRole("admin"): chỉ admin.
 * Ném AuthError nếu không đủ quyền (RLS vẫn chặn thêm một lớp ở DB).
 */
export async function requireRole(need: UserRole = "editor"): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) throw new AuthError("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.", "unauthenticated");
  if (!allowed(session.profile.role, need)) {
    throw new AuthError(
      need === "admin" ? "Chỉ quản trị viên (admin) được làm thao tác này." : "Bạn không có quyền.",
      "forbidden",
    );
  }
  return session;
}

/** Dùng trong Server Component của trang admin: chuyển hướng thay vì ném lỗi. */
export async function requirePageRole(need: UserRole = "editor"): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!allowed(session.profile.role, need)) redirect("/admin?error=admin-only");
  return session;
}

/** Kết quả chuẩn của server action admin, để form hiện toast tiếng Việt. */
export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Bọc server action: bắt AuthError và lỗi bất ngờ thành thông báo tiếng Việt. */
export async function runAction<T>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    const result = await fn();
    if (result.ok) after(drainSyncQueue);
    return result;
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: error.message };
    // redirect()/notFound() của Next.js phải được ném tiếp
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[admin action]", error);
    return { ok: false, message: "Có lỗi xảy ra, vui lòng thử lại." };
  }
}

/**
 * Sau mỗi thao tác admin thành công: chép ngay việc đồng bộ Drive đang chờ (trigger DB đã xếp hàng),
 * chạy trong cùng lượt gọi hàm nên không tốn thêm lượt Netlify. Lịch hằng giờ chỉ còn để dọn sót.
 */
async function drainSyncQueue() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.GOOGLE_CLIENT_ID) return;
  try {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const { count } = await createAdminClient()
      .from("sync_jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .neq("type", "notify.lead")
      .lte("run_after", new Date().toISOString());
    if (!count) return;
    const { processSyncQueue } = await import("@/lib/sync/runner");
    await processSyncQueue(10, 15_000);
  } catch (e) {
    console.error("[sync] chạy hàng đợi sau thao tác admin", e);
  }
}
