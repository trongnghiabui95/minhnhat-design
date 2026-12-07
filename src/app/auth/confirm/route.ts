import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeAdminPath } from "@/lib/validation/auth";

/**
 * Xác nhận link email dạng token_hash (khuyến nghị cho mẫu email Supabase):
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/dat-lai-mat-khau
 * Dùng được ở mọi trình duyệt (không cần cùng trình duyệt đã yêu cầu như PKCE).
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeAdminPath(url.searchParams.get("next"));

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      const dest = type === "invite" || type === "recovery" ? "/admin/dat-lai-mat-khau" : next;
      return NextResponse.redirect(new URL(dest, url.origin));
    }
    console.error("[auth/confirm]", error);
  }
  return NextResponse.redirect(new URL("/admin/login?error=link", url.origin));
}
