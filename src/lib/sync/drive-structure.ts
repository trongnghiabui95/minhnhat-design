import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createFolder, fileExists, renameFile, trashFile } from "@/lib/google/drive";
import { createSpreadsheet } from "@/lib/google/sheets";
import { gfetch } from "@/lib/google/api";
import { TAB_LIST } from "@/lib/sync/tabs";
import type { GoogleConnection } from "@/types/database";

export const ROOT_NAME = "MINHAT Design - Du lieu website";

export type Conn = GoogleConnection & { sheet_ids: Record<string, number>; project_folders: Record<string, { folder_id: string; slug: string }> };

export async function getConnection(): Promise<Conn | null> {
  const { data } = await createAdminClient().from("google_connection").select("*").eq("id", 1).maybeSingle();
  if (!data?.refresh_token_enc) return null;
  return data as Conn;
}

async function save(patch: Partial<GoogleConnection>) {
  const { error } = await createAdminClient().from("google_connection").update(patch).eq("id", 1);
  if (error) throw error;
}

/**
 * Tạo (nếu chưa có) cấu trúc trên Drive:
 * MINHAT Design - Du lieu website/ { MINHAT-du-lieu (Sheet), images/, Sao-luu/ }
 * Thư mục gốc đặt theo GOOGLE_DRIVE_ROOT_FOLDER_ID nếu thư mục đó do website tạo; không thì tạo mới.
 */
export async function ensureStructure(conn: Conn): Promise<Conn> {
  let root = conn.root_folder_id;
  if (!(await fileExists(root))) {
    const parent = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
    const created = await createFolder(ROOT_NAME, parent && (await fileExists(parent)) ? parent : undefined);
    root = created.id;
    conn = { ...conn, root_folder_id: root, images_folder_id: null, backup_folder_id: null, spreadsheet_id: null, project_folders: {} };
    await save({ root_folder_id: root, images_folder_id: null, backup_folder_id: null, spreadsheet_id: null, project_folders: {} });
  }
  if (!(await fileExists(conn.images_folder_id))) {
    const f = await createFolder("images", root!);
    conn = { ...conn, images_folder_id: f.id, project_folders: {} };
    await save({ images_folder_id: f.id, project_folders: {} });
  }
  if (!(await fileExists(conn.backup_folder_id))) {
    const f = await createFolder("Sao-luu", root!);
    conn = { ...conn, backup_folder_id: f.id };
    await save({ backup_folder_id: f.id });
  }
  if (!(await fileExists(conn.spreadsheet_id))) {
    const { spreadsheetId, sheetIds } = await createSpreadsheet("MINHAT-du-lieu", TAB_LIST.map((t) => ({ name: t.name, headers: [...t.headers] })));
    // Chuyển Sheet vào thư mục gốc
    await gfetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}?addParents=${root}&removeParents=root&fields=id`, { method: "PATCH", body: "{}" });
    conn = { ...conn, spreadsheet_id: spreadsheetId, sheet_ids: sheetIds };
    await save({ spreadsheet_id: spreadsheetId, sheet_ids: sheetIds });
  }
  return conn;
}

/** Thư mục ảnh của dự án images/<slug>/ (tạo nếu chưa có, đổi tên nếu slug đổi). */
export async function ensureProjectFolder(conn: Conn, projectId: string, slug: string): Promise<string> {
  const known = conn.project_folders[projectId];
  if (known && (await fileExists(known.folder_id))) {
    if (known.slug !== slug) {
      await renameFile(known.folder_id, slug);
      conn.project_folders[projectId] = { folder_id: known.folder_id, slug };
      await save({ project_folders: conn.project_folders });
    }
    return known.folder_id;
  }
  const f = await createFolder(slug, conn.images_folder_id!);
  conn.project_folders[projectId] = { folder_id: f.id, slug };
  await save({ project_folders: conn.project_folders });
  return f.id;
}

export async function trashProjectFolder(conn: Conn, projectId: string) {
  const known = conn.project_folders[projectId];
  if (!known) return;
  await trashFile(known.folder_id).catch(() => {});
  delete conn.project_folders[projectId];
  await save({ project_folders: conn.project_folders });
}

export async function touchSync(field: "last_sync_at" | "last_backup_at") {
  await save({ [field]: new Date().toISOString() });
}
