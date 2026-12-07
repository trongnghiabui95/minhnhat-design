import { NextResponse, type NextRequest } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { processSyncQueue } from "@/lib/sync/runner";

export const maxDuration = 26;

/** Xử lý hàng đợi đồng bộ Drive + thông báo (Netlify Scheduled Function gọi mỗi phút). */
export async function POST(request: NextRequest) {
  if (!isCronAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ error: "Thiếu SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  try {
    return NextResponse.json(await processSyncQueue());
  } catch (e) {
    console.error("[cron/hang-doi]", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
