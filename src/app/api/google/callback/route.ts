import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth";
import { exchangeCodeAndSave } from "@/lib/google/oauth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureStructure, getConnection } from "@/lib/sync/drive-structure";
import { logActivity } from "@/lib/activity";

export const maxDuration = 60;

/** Google gọi lại sau khi chủ doanh nghiệp đồng ý: lưu token, tạo thư mục + Sheet, đồng bộ toàn bộ. */
export async function GET(request: NextRequest) {
  const back = (q: string) => NextResponse.redirect(new URL(`/admin/dong-bo?${q}`, request.url));
  const session = await getStaffSession();
  if (!session || session.profile.role !== "admin") return NextResponse.redirect(new URL("/admin/login", request.url));
  const sp = request.nextUrl.searchParams;
  if (sp.get("error")) return back("error=denied");
  const state = request.cookies.get("g_oauth_state")?.value;
  if (!state || state !== sp.get("state") || !sp.get("code")) return back("error=state");
  try {
    await exchangeCodeAndSave(sp.get("code")!);
    const conn = await getConnection();
    if (conn) await ensureStructure(conn);
    await createAdminClient().rpc("enqueue_sync", { p_type: "full.resync", p_payload: {} });
    await logActivity(session.userId, "update", "sync", "google-connect");
  } catch (e) {
    console.error("[google/callback]", e);
    return back("error=exchange");
  }
  const res = back("ok=1");
  res.cookies.delete({ name: "g_oauth_state", path: "/api/google" });
  return res;
}
