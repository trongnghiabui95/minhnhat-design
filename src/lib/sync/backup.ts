import "server-only";

import ExcelJS from "exceljs";
import { listChildren, trashFile, uploadFile } from "@/lib/google/drive";
import { vnDay } from "@/lib/dates";
import { allRows } from "@/lib/sync/rows";
import { TABS, type TabKey } from "@/lib/sync/tabs";
import { touchSync, type Conn } from "@/lib/sync/drive-structure";

const KEEP_BACKUPS = 30;

/** Bản Excel đầy đủ mọi tab (dùng cho sao lưu đêm, "Xuất Excel ngay"). */
export async function buildWorkbook(conn: Conn | null): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "MINHAT Design";
  wb.created = new Date();
  for (const key of Object.keys(TABS) as TabKey[]) {
    const t = TABS[key];
    const ws = wb.addWorksheet(t.name, { views: [{ state: "frozen", ySplit: 1 }] });
    ws.columns = t.headers.map((h) => ({ header: h, width: Math.min(40, Math.max(12, h.length + 4)) }));
    ws.getRow(1).font = { bold: true };
    for (const row of await allRows(key, conn?.project_folders ?? {})) ws.addRow(row.map((v) => (v === null ? "" : v)));
  }
  return new Uint8Array((await wb.xlsx.writeBuffer()) as ArrayBuffer);
}

/** Xuất Excel vào Sao-luu/MINHAT-YYYY-MM-DD.xlsx, giữ 30 bản gần nhất. */
export async function exportBackupToDrive(conn: Conn) {
  const name = `MINHAT-${vnDay()}.xlsx`;
  const data = await buildWorkbook(conn);
  const existing = await listChildren(conn.backup_folder_id!, "createdTime desc");
  // Cùng ngày: thay bản cũ
  for (const f of existing.filter((f) => f.name === name)) await trashFile(f.id);
  const file = await uploadFile(name, conn.backup_folder_id!, data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const backups = existing.filter((f) => /^MINHAT-\d{4}-\d{2}-\d{2}\.xlsx$/.test(f.name) && f.name !== name);
  for (const old of backups.slice(KEEP_BACKUPS - 1)) await trashFile(old.id).catch(() => {});
  await touchSync("last_backup_at");
  return file;
}

/** Bản sao cơ sở dữ liệu (pg_dump từ GitHub Actions) đẩy lên Sao-luu/. */
export async function uploadDatabaseDump(conn: Conn, name: string, data: Uint8Array) {
  const existing = await listChildren(conn.backup_folder_id!, "createdTime desc");
  const file = await uploadFile(name, conn.backup_folder_id!, data, "application/gzip");
  const dumps = existing.filter((f) => f.name.endsWith(".sql.gz"));
  for (const old of dumps.slice(KEEP_BACKUPS - 1)) await trashFile(old.id).catch(() => {});
  return file;
}
