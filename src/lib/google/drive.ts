import "server-only";

import { gfetch } from "@/lib/google/api";

const DRIVE = "https://www.googleapis.com/drive/v3/files";
const FOLDER = "application/vnd.google-apps.folder";

export interface DriveFile {
  id: string;
  name: string;
  webViewLink?: string;
  createdTime?: string;
}

export async function createFolder(name: string, parentId?: string): Promise<DriveFile> {
  return gfetch<DriveFile>(`${DRIVE}?fields=id,name,webViewLink`, {
    method: "POST",
    body: JSON.stringify({ name, mimeType: FOLDER, ...(parentId ? { parents: [parentId] } : {}) }),
  });
}

/** File còn tồn tại (không ở thùng rác) và website còn quyền truy cập? */
export async function fileExists(id: string | null | undefined): Promise<boolean> {
  if (!id) return false;
  try {
    const f = await gfetch<{ trashed?: boolean }>(`${DRIVE}/${id}?fields=id,trashed`);
    return !f.trashed;
  } catch {
    return false;
  }
}

export async function renameFile(id: string, name: string) {
  return gfetch(`${DRIVE}/${id}?fields=id`, { method: "PATCH", body: JSON.stringify({ name }) });
}

/** Chuyển vào thùng rác Drive (không xoá vĩnh viễn). */
export async function trashFile(id: string) {
  return gfetch(`${DRIVE}/${id}?fields=id`, { method: "PATCH", body: JSON.stringify({ trashed: true }) });
}

export async function moveToFolder(id: string, parentId: string) {
  const f = await gfetch<{ parents?: string[] }>(`${DRIVE}/${id}?fields=parents`);
  const remove = (f.parents ?? []).join(",");
  return gfetch(`${DRIVE}/${id}?addParents=${parentId}${remove ? `&removeParents=${remove}` : ""}&fields=id`, { method: "PATCH", body: "{}" });
}

export async function listChildren(parentId: string, orderBy = "createdTime desc"): Promise<DriveFile[]> {
  const q = encodeURIComponent(`'${parentId}' in parents and trashed = false`);
  const r = await gfetch<{ files: DriveFile[] }>(`${DRIVE}?q=${q}&orderBy=${encodeURIComponent(orderBy)}&pageSize=200&fields=files(id,name,createdTime,webViewLink)`);
  return r.files ?? [];
}

/** Tải file lên Drive (resumable upload, dùng cho cả ảnh gốc 15 MB). */
export async function uploadFile(name: string, parentId: string, data: Uint8Array, mimeType: string): Promise<DriveFile> {
  const init = await gfetch<Response>("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,webViewLink", {
    method: "POST",
    raw: true,
    headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": mimeType, "X-Upload-Content-Length": String(data.byteLength) },
    body: JSON.stringify({ name, parents: [parentId] }),
  });
  const location = init.headers.get("location");
  if (!location) throw new Error("Drive không trả link tải lên");
  const res = await fetch(location, {
    method: "PUT",
    headers: { "Content-Type": mimeType, "Content-Length": String(data.byteLength) },
    body: data as unknown as BodyInit,
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`Tải lên Drive thất bại ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as DriveFile;
}

export const folderUrl = (id: string) => `https://drive.google.com/drive/folders/${id}`;
export const fileUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;
