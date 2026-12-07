import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth";
import { SLUG_PATTERN } from "@/lib/slug";

/**
 * Bật chế độ xem trước (Draft Mode) cho admin/editor rồi mở trang dự án:
 * xem được cả bản nháp / hẹn giờ mà khách chưa thấy.
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const session = await getStaffSession();
  if (!session) return NextResponse.redirect(new URL("/admin/login", request.url));
  if (!SLUG_PATTERN.test(slug)) return NextResponse.json({ error: "Đường dẫn không hợp lệ" }, { status: 400 });
  (await draftMode()).enable();
  return NextResponse.redirect(new URL(`/du-an/${slug}`, request.url));
}
