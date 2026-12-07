import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * Tăng lượt xem dự án. Chống đếm trùng: cookie riêng cho mỗi dự án, hết hạn sau 24 giờ.
 * (Trang chi tiết được cache tĩnh nên đếm qua API này thay vì lúc dựng trang.)
 */
export async function POST(request: NextRequest) {
  let id = "";
  try {
    id = String(((await request.json()) as { id?: string }).id ?? "");
  } catch {
    /* bỏ qua */
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false }, { status: 400 });

  const cookieName = `mv_${id.replace(/-/g, "").slice(0, 16)}`;
  if (request.cookies.get(cookieName)) return NextResponse.json({ ok: true, counted: false });

  const { error } = await createPublicClient().rpc("increment_project_view", { p_project_id: id });
  if (error) {
    console.error("[view]", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  const res = NextResponse.json({ ok: true, counted: true });
  res.cookies.set(cookieName, "1", { maxAge: 60 * 60 * 24, httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  return res;
}
