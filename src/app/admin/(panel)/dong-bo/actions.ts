"use server";

import { revalidatePath } from "next/cache";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { createAdminClient } from "@/lib/supabase/admin";
import { disconnectGoogle } from "@/lib/google/oauth";
import { ensureStructure, getConnection } from "@/lib/sync/drive-structure";
import { exportBackupToDrive } from "@/lib/sync/backup";
import { processSyncQueue } from "@/lib/sync/runner";

const done = (message: string): ActionResult => {
  revalidatePath("/admin/dong-bo");
  return { ok: true, message };
};

export async function resyncAllAction(): Promise<ActionResult> {
  return runAction(async () => {
    const s = await requireRole("admin");
    const { error } = await createAdminClient().rpc("enqueue_sync", { p_type: "full.resync", p_payload: {} });
    if (error) throw error;
    await logActivity(s.userId, "update", "sync", "full-resync");
    const r = await processSyncQueue(5, 22_000);
    return done(`Đã bắt đầu đồng bộ lại toàn bộ (${r.done} việc xong, phần còn lại chạy nền).`);
  });
}

export async function exportNowAction(): Promise<ActionResult<{ name: string }>> {
  return runAction(async () => {
    const s = await requireRole("admin");
    const conn = await getConnection();
    if (!conn) return { ok: false, message: "Chưa kết nối Google." };
    const file = await exportBackupToDrive(await ensureStructure(conn));
    await logActivity(s.userId, "export", "sync", file.name);
    revalidatePath("/admin/dong-bo");
    return { ok: true, message: `Đã xuất ${file.name} vào thư mục Sao-luu.`, data: { name: file.name } };
  });
}

export async function runQueueNowAction(): Promise<ActionResult> {
  return runAction(async () => {
    await requireRole("admin");
    const r = await processSyncQueue(15, 22_000);
    return done(r.connected ? `Đã xử lý ${r.processed} việc (${r.done} xong, ${r.retried} thử lại, ${r.failed} thất bại).` : "Chưa kết nối Google.");
  });
}

export async function retryFailedAction(): Promise<ActionResult> {
  return runAction(async () => {
    await requireRole("admin");
    const { error, count } = await createAdminClient()
      .from("sync_jobs")
      .update({ status: "pending", attempts: 0, run_after: new Date().toISOString() }, { count: "exact" })
      .eq("status", "failed");
    if (error) throw error;
    return done(`Đã đưa ${count ?? 0} việc thất bại vào hàng đợi.`);
  });
}

export async function disconnectAction(): Promise<ActionResult> {
  return runAction(async () => {
    const s = await requireRole("admin");
    await disconnectGoogle();
    await logActivity(s.userId, "update", "sync", "google-disconnect");
    return done("Đã ngắt kết nối Google. Dữ liệu trên Drive vẫn giữ nguyên.");
  });
}
