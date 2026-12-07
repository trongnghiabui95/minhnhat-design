import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeAdminPath } from "@/lib/validation/auth";

/**
 * Đổi mã (PKCE) trong link email (đặt lại mật khẩu, mời người dùng) thành phiên đăng nhập,
 * rồi chuyển tới trang tiếp theo trong /admin.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = safeAdminPath(url.searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
    console.error("[auth/callback]", error);
  }
  // Link mời (dạng #access_token=...) không đi qua server: trang đặt mật khẩu tự xử lý.
  if (!code && next === "/admin/dat-lai-mat-khau") return NextResponse.redirect(new URL(next, url.origin));
  return NextResponse.redirect(new URL("/admin/login?error=link", url.origin));
}
