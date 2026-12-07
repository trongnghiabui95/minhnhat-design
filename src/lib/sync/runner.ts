import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { fileExists, renameFile, trashFile, uploadFile } from "@/lib/google/drive";
import { deleteRow, resetTab, upsertRow } from "@/lib/google/sheets";
import { IMAGE_WIDTHS, imageUrl } from "@/lib/image-loader";
import { notifyNewLead } from "@/lib/notify/lead-notify";
import { allRows, categoryRow, commentRow, imageFileName, imageRow, leadRow, projectRow, settingRow, userRow } from "@/lib/sync/rows";
import { TABS, type TabKey } from "@/lib/sync/tabs";
import { ensureProjectFolder, ensureStructure, getConnection, touchSync, trashProjectFolder, type Conn } from "@/lib/sync/drive-structure";
import { exportBackupToDrive } from "@/lib/sync/backup";
import type { SyncJob } from "@/types/database";

export const MAX_ATTEMPTS = 5;

type Payload = { id?: string; slug?: string; drive_file_id?: string | null; project_id?: string; attempt?: number };

async function upsertTab(conn: Conn, tab: TabKey, id: string, row: (string | number | boolean | null)[] | null) {
  if (row) await upsertRow(conn.spreadsheet_id!, TABS[tab].name, id, row);
  else await deleteRow(conn.spreadsheet_id!, conn.sheet_ids[TABS[tab].name], TABS[tab].name, id);
}

/** Chép ảnh gốc sang images/<slug>/ (hoặc bản WebP lớn nhất nếu không còn ảnh gốc), cập nhật tab Hinh anh. */
async function syncImage(conn: Conn, id: string) {
  const admin = createAdminClient();
  const { data: img } = await admin.from("project_images").select("*, projects!project_images_project_id_fkey(id, slug)").eq("id", id).maybeSingle();
  if (!img) return upsertTab(conn, "images", id, null);
  const project = (img as unknown as { projects: { id: string; slug: string } | null }).projects!;
  const folder = await ensureProjectFolder(conn, project.id, project.slug);
  const ext = (img.original_name?.match(/\.([a-z0-9]+)$/i)?.[1] ?? (img.original_path ? img.original_path.split(".").pop() : "webp") ?? "jpg").toLowerCase();
  const name = imageFileName(img.sort_order, img.alt, ext);

  let driveId = img.drive_file_id;
  if (!(await fileExists(driveId))) {
    let bytes: Uint8Array;
    let mime = "image/webp";
    if (img.original_path) {
      const { data, error } = await admin.storage.from("project-originals").download(img.original_path);
      if (error || !data) throw new Error(`Không tải được ảnh gốc: ${error?.message}`);
      bytes = new Uint8Array(await data.arrayBuffer());
      mime = data.type || "image/jpeg";
    } else {
      // Không còn ảnh gốc (ảnh mẫu / đã dọn): lấy bản lớn nhất trên web
      const res = await fetch(imageUrl(img.storage_path, IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]));
      if (!res.ok) throw new Error(`Không tải được ảnh ${res.status}`);
      bytes = new Uint8Array(await res.arrayBuffer());
      mime = res.headers.get("content-type") ?? "image/webp";
    }
    const file = await uploadFile(img.original_path ? name : name.replace(/\.[a-z0-9]+$/, ".webp"), folder, bytes, mime);
    driveId = file.id;
    await admin.from("project_images").update({ drive_file_id: driveId, original_path: null }).eq("id", id);
    // Đã có bản gốc trên Drive → xoá khỏi Supabase để tiết kiệm dung lượng gói Free
    if (img.original_path) await admin.storage.from("project-originals").remove([img.original_path]);
  } else {
    await renameFile(driveId!, name).catch(() => {});
  }
  await upsertTab(conn, "images", id, await imageRow(id, name));
}

async function runJob(conn: Conn, job: SyncJob) {
  const p = (job.payload ?? {}) as Payload;
  const id = p.id ?? "";
  switch (job.type) {
    case "project.upsert": {
      const { data } = await createAdminClient().from("projects").select("slug").eq("id", id).maybeSingle();
      if (data) await ensureProjectFolder(conn, id, data.slug);
      return upsertTab(conn, "projects", id, await projectRow(id, conn.project_folders));
    }
    case "project.rename":
      if (p.slug) await ensureProjectFolder(conn, id, p.slug);
      return upsertTab(conn, "projects", id, await projectRow(id, conn.project_folders));
    case "project.delete":
      await trashProjectFolder(conn, id);
      return upsertTab(conn, "projects", id, null);
    case "image.upsert":
      return syncImage(conn, id);
    case "image.delete":
      if (p.drive_file_id) await trashFile(p.drive_file_id).catch(() => {}); // thùng rác Drive, không xoá vĩnh viễn
      return upsertTab(conn, "images", id, null);
    case "lead.upsert":
    case "lead.delete":
      return upsertTab(conn, "leads", id, job.type.endsWith("delete") ? null : await leadRow(id));
    case "comment.upsert":
    case "comment.delete":
      return upsertTab(conn, "comments", id, job.type.endsWith("delete") ? null : await commentRow(id));
    case "category.upsert":
    case "category.delete":
      return upsertTab(conn, "categories", id, job.type.endsWith("delete") ? null : await categoryRow(id));
    case "settings.upsert":
      return upsertTab(conn, "settings", id, await settingRow(id));
    case "user.upsert":
    case "user.delete":
      return upsertTab(conn, "users", id, job.type.endsWith("delete") ? null : await userRow(id));
    case "full.resync":
      return fullResync(conn);
    case "export.xlsx":
      await exportBackupToDrive(conn);
      return;
    default:
      throw new Error(`Loại việc không hỗ trợ: ${job.type}`);
  }
}

/** Dựng lại toàn bộ Sheet và chép đủ ảnh còn thiếu. */
export async function fullResync(conn: Conn) {
  const admin = createAdminClient();
  const { data: projects } = await admin.from("projects").select("id, slug");
  for (const pr of projects ?? []) await ensureProjectFolder(conn, pr.id, pr.slug);
  for (const key of Object.keys(TABS) as TabKey[]) {
    await resetTab(conn.spreadsheet_id!, TABS[key].name, [...TABS[key].headers], await allRows(key, conn.project_folders));
  }
  const { data: missing } = await admin.from("project_images").select("id").is("drive_file_id", null);
  for (const m of missing ?? []) await admin.rpc("enqueue_sync", { p_type: "image.upsert", p_payload: { id: m.id } });
}

export interface RunResult {
  connected: boolean;
  processed: number;
  done: number;
  failed: number;
  retried: number;
}

/**
 * Xử lý hàng đợi (gọi mỗi phút bởi Netlify Scheduled Function, hoặc nút trong admin).
 * Lỗi → thử lại tối đa 5 lần, chờ tăng dần (2, 4, 8, 16 phút), rồi đánh dấu thất bại.
 */
export async function processSyncQueue(limit = 15, deadlineMs = 20_000): Promise<RunResult> {
  const admin = createAdminClient();
  const started = Date.now();
  const result: RunResult = { connected: false, processed: 0, done: 0, failed: 0, retried: 0 };
  await admin.rpc("requeue_stuck_sync_jobs");

  // Việc gửi thông báo khách mới không cần Google Drive
  const notify = await admin.from("sync_jobs").select("*").eq("type", "notify.lead").eq("status", "pending").lte("run_after", new Date().toISOString()).limit(10);
  for (const job of notify.data ?? []) {
    await admin.from("sync_jobs").update({ status: "done" }).eq("id", job.id);
    const p = job.payload as Payload;
    if (p.id) await notifyNewLead(p.id, p.attempt ?? 2).catch((e) => console.error("[queue] notify", e));
  }

  let conn = await getConnection();
  if (!conn) return result;
  result.connected = true;
  conn = await ensureStructure(conn);

  const { data: jobs, error } = await admin.rpc("claim_sync_jobs", { p_limit: limit });
  if (error) throw error;
  for (const job of (jobs ?? []).filter((j) => j.type !== "notify.lead")) {
    if (Date.now() - started > deadlineMs) {
      await admin.from("sync_jobs").update({ status: "pending", attempts: Math.max(0, job.attempts - 1) }).eq("id", job.id);
      continue;
    }
    result.processed++;
    try {
      await runJob(conn, job);
      await admin.from("sync_jobs").update({ status: "done", last_error: null }).eq("id", job.id);
      result.done++;
    } catch (e) {
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 1000);
      console.error(`[sync] ${job.type} #${job.id} lần ${job.attempts}:`, msg);
      if (job.attempts >= MAX_ATTEMPTS) {
        await admin.from("sync_jobs").update({ status: "failed", last_error: msg }).eq("id", job.id);
        result.failed++;
      } else {
        const wait = 2 ** job.attempts * 60_000;
        await admin.from("sync_jobs").update({ status: "pending", last_error: msg, run_after: new Date(Date.now() + wait).toISOString() }).eq("id", job.id);
        result.retried++;
      }
    }
  }
  if (result.done) await touchSync("last_sync_at");
  // Dọn việc đã xong hơn 7 ngày
  await admin.from("sync_jobs").delete().eq("status", "done").lt("updated_at", new Date(Date.now() - 7 * 86_400_000).toISOString());
  return result;
}
