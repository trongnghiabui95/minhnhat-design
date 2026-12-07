import { NextResponse, type NextRequest } from "next/server";
import ExcelJS from "exceljs";
import { getStaffSession } from "@/lib/auth";
import { listLeads, parseLeadFilters } from "@/lib/data/admin-leads";
import { LEAD_STATUS_LABEL } from "@/lib/labels";
import { formatDateTime, vnDay } from "@/lib/dates";
import { logActivity } from "@/lib/activity";

export const runtime = "nodejs";

const COLUMNS = [
  ["Thời gian", 18],
  ["Họ tên", 24],
  ["Số điện thoại", 14],
  ["Email", 26],
  ["Nhu cầu / lời nhắn", 40],
  ["Diện tích (m²)", 12],
  ["Ngân sách", 16],
  ["Dự án quan tâm", 30],
  ["Trạng thái", 14],
  ["Nguồn", 12],
  ["Ghi chú", 40],
] as const;

/** Xuất danh sách khách theo bộ lọc (khoảng ngày, trạng thái, dự án) ra CSV hoặc Excel. */
export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const leads = await listLeads(parseLeadFilters(sp), 20000);
  const rows = leads.map((l) => [
    formatDateTime(l.created_at),
    l.full_name,
    l.phone,
    l.email ?? "",
    l.message ?? "",
    l.area_m2 ? Number(l.area_m2) : "",
    l.budget_range ?? "",
    l.projects?.title ?? "",
    LEAD_STATUS_LABEL[l.status],
    l.source ?? "",
    l.note ?? "",
  ]);
  const name = `khach-hang-MINHAT-${vnDay()}`;
  await logActivity(session.userId, "export", "lead", `${leads.length} dòng`);

  if (sp.format === "csv") {
    // Chặn công thức Excel (CSV injection): thêm ' trước ô bắt đầu bằng = + - @
    const cell = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = `'${s}`;
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [COLUMNS.map(([h]) => h), ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    // BOM để Excel đọc đúng tiếng Việt
    return new NextResponse(`﻿${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "MINHAT Design";
  const ws = wb.addWorksheet("Khach lien he", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLUMNS.map(([header, width]) => ({ header, width }));
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => ws.addRow(r));
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };
  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buf as ArrayBuffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
