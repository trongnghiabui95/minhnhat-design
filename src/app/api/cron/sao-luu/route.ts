import { NextResponse, type NextRequest } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureStructure, getConnection } from "@/lib/sync/drive-structure";
import { exportBackupToDrive } from "@/lib/sync/backup";
import { checkFreeTierUsage } from "@/lib/usage";

export const maxDuration = 60;

/**
 * Chạy mỗi đêm 02:00 giờ Việt Nam: xuất Excel sao lưu lên Drive (giữ 30 bản),
 * kiểm tra hạn mức gói Free và cảnh báo Telegram khi vượt 80%.
 */
export async function POST(request: NextRequest) {
  if (!isCronAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const out: Record<string, unknown> = {};
  try {
    out.usage = await checkFreeTierUsage({ alert: true });
  } catch (e) {
    out.usageError = e instanceof Error ? e.message : String(e);
  }
  const conn = await getConnection();
  if (!conn) return NextResponse.json({ ...out, backup: "Chưa kết nối Google" });
  try {
    const file = await exportBackupToDrive(await ensureStructure(conn));
    out.backup = file.name;
  } catch (e) {
    console.error("[cron/sao-luu]", e);
    // Lỗi thì xếp việc để hàng đợi thử lại
    await createAdminClient().rpc("enqueue_sync", { p_type: "export.xlsx", p_payload: {} });
    out.backupError = e instanceof Error ? e.message : String(e);
  }
  return NextResponse.json(out);
}
