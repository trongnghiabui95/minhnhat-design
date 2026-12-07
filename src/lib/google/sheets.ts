import "server-only";

import { gfetch } from "@/lib/google/api";

const API = "https://sheets.googleapis.com/v4/spreadsheets";
export const SHEET_WARNING =
  "⚠ Dữ liệu tự động đồng bộ MỘT CHIỀU từ website. Mọi chỉnh sửa làm trên trang quản trị website; sửa ở đây KHÔNG thay đổi website và sẽ bị ghi đè ở lần đồng bộ sau.";
const DATA_START_ROW = 3; // hàng 1: cảnh báo, hàng 2: tiêu đề cột

type Cell = string | number | boolean | null;
const q = (tab: string) => `'${tab.replace(/'/g, "''")}'`;
const norm = (row: Cell[]) => row.map((v) => (v === null || v === undefined ? "" : v));

export async function createSpreadsheet(title: string, tabs: { name: string; headers: string[] }[]) {
  const r = await gfetch<{ spreadsheetId: string; sheets: { properties: { sheetId: number; title: string } }[] }>(API, {
    method: "POST",
    body: JSON.stringify({ properties: { title, locale: "vi_VN", timeZone: "Asia/Ho_Chi_Minh" }, sheets: tabs.map((t) => ({ properties: { title: t.name } })) }),
  });
  const sheetIds: Record<string, number> = {};
  for (const s of r.sheets) sheetIds[s.properties.title] = s.properties.sheetId;
  await Promise.all(tabs.map((t) => resetTab(r.spreadsheetId, t.name, t.headers)));
  await formatTabs(r.spreadsheetId, Object.values(sheetIds));
  return { spreadsheetId: r.spreadsheetId, sheetIds };
}

/** Tô đậm tiêu đề, cố định 2 hàng đầu, bật cảnh báo khi sửa tay (protected range dạng cảnh báo). */
async function formatTabs(spreadsheetId: string, ids: number[]) {
  const requests = ids.flatMap((sheetId) => [
    { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 2 } }, fields: "gridProperties.frozenRowCount" } },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
        cell: { userEnteredFormat: { backgroundColor: { red: 1, green: 0.95, blue: 0.8 }, textFormat: { bold: true, foregroundColor: { red: 0.55, green: 0.3, blue: 0 } } } },
        fields: "userEnteredFormat(backgroundColor,textFormat)",
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 2 },
        cell: { userEnteredFormat: { backgroundColor: { red: 0.24, green: 0.2, blue: 0.18 }, textFormat: { bold: true, foregroundColor: { red: 0.96, green: 0.96, blue: 0.94 } } } },
        fields: "userEnteredFormat(backgroundColor,textFormat)",
      },
    },
    { addProtectedRange: { protectedRange: { range: { sheetId }, description: "Dữ liệu đồng bộ từ website – sửa trên trang quản trị", warningOnly: true } } },
  ]);
  await gfetch(`${API}/${spreadsheetId}:batchUpdate`, { method: "POST", body: JSON.stringify({ requests }) });
}

/** Xoá dữ liệu tab, ghi lại cảnh báo + tiêu đề (+ dữ liệu nếu có). */
export async function resetTab(spreadsheetId: string, tab: string, headers: string[], rows: Cell[][] = []) {
  await gfetch(`${API}/${spreadsheetId}/values/${encodeURIComponent(`${q(tab)}!A:ZZ`)}:clear`, { method: "POST", body: "{}" });
  await gfetch(`${API}/${spreadsheetId}/values/${encodeURIComponent(`${q(tab)}!A1`)}?valueInputOption=RAW`, {
    method: "PUT",
    body: JSON.stringify({ values: [[SHEET_WARNING], headers, ...rows.map(norm)] }),
  });
}

async function findRow(spreadsheetId: string, tab: string, id: string): Promise<number | null> {
  const r = await gfetch<{ values?: string[][] }>(`${API}/${spreadsheetId}/values/${encodeURIComponent(`${q(tab)}!A${DATA_START_ROW}:A`)}`);
  const idx = (r.values ?? []).findIndex((v) => v[0] === id);
  return idx === -1 ? null : DATA_START_ROW + idx;
}

/** Cập nhật dòng theo id (cột A); chưa có thì thêm cuối. Không tạo trùng. */
export async function upsertRow(spreadsheetId: string, tab: string, id: string, row: Cell[]) {
  const at = await findRow(spreadsheetId, tab, id);
  if (at) {
    await gfetch(`${API}/${spreadsheetId}/values/${encodeURIComponent(`${q(tab)}!A${at}`)}?valueInputOption=RAW`, {
      method: "PUT",
      body: JSON.stringify({ values: [norm(row)] }),
    });
  } else {
    await gfetch(`${API}/${spreadsheetId}/values/${encodeURIComponent(`${q(tab)}!A${DATA_START_ROW}`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: "POST",
      body: JSON.stringify({ values: [norm(row)] }),
    });
  }
}

export async function deleteRow(spreadsheetId: string, sheetId: number | undefined, tab: string, id: string) {
  const at = await findRow(spreadsheetId, tab, id);
  if (!at || sheetId === undefined) return;
  await gfetch(`${API}/${spreadsheetId}:batchUpdate`, {
    method: "POST",
    body: JSON.stringify({ requests: [{ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: at - 1, endIndex: at } } }] }),
  });
}

export const sheetUrl = (id: string) => `https://docs.google.com/spreadsheets/d/${id}/edit`;
