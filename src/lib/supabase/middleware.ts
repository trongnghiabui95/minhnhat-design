import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";

/** Trang /admin không cần đăng nhập. */
const ADMIN_PUBLIC_PATHS = ["/admin/login", "/admin/quen-mat-khau"];
/** Trang chỉ admin vào được (editor bị chuyển về /admin). */
const ADMIN_ONLY_PATHS = ["/admin/nguoi-dung", "/admin/cai-dat", "/admin/dong-bo"];
/** Trang /admin chỉ cần đăng nhập (chưa cần vai trò / xác thực 2 lớp). */
const ADMIN_SESSION_ONLY_PATHS = ["/admin/dat-lai-mat-khau", "/admin/xac-thuc-2-lop"];

const matches = (pathname: string, list: string[]) => list.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * Làm mới phiên Supabase trên mỗi request (theo hướng dẫn @supabase/ssr)
 * và chặn /admin/* khi chưa đăng nhập hoặc không phải admin/editor.
 * Server action và RLS vẫn kiểm tra quyền lần nữa (không chỉ dựa vào middleware).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isSupabaseConfigured) {
    if (isAdmin && !matches(pathname, ADMIN_PUBLIC_PATHS)) {
      return NextResponse.redirect(new URL("/admin/login?error=config", request.url));
    }
    return response;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Không chèn code giữa createServerClient và getClaims(): dễ làm người dùng bị đăng xuất ngẫu nhiên.
  // getClaims() tự làm mới phiên khi hết hạn và xác minh JWT tại chỗ (khoá ES256), không gọi máy chủ Auth.
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;

  if (!isAdmin || matches(pathname, ADMIN_PUBLIC_PATHS)) return response;

  // Chuyển hướng nhưng giữ cookie phiên vừa làm mới
  const redirectTo = (path: string, params?: Record<string, string>) => {
    const url = new URL(path, request.url);
    for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, v);
    const res = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (!userId) {
    return redirectTo("/admin/login", { next: pathname + request.nextUrl.search });
  }
  if (matches(pathname, ADMIN_SESSION_ONLY_PATHS)) return response;

  // Bắt buộc xác thực 2 lớp nếu tài khoản đã bật
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    return redirectTo("/admin/xac-thuc-2-lop", { next: pathname });
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
    return redirectTo("/admin/login", { error: "forbidden" });
  }
  // Trang chỉ dành cho admin
  if (ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p)) && profile.role !== "admin") {
    return redirectTo("/admin", { error: "admin-only" });
  }

  return response;
}
