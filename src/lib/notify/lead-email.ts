import "server-only";

import type { Lead } from "@/types/database";
import { formatDateTime } from "@/lib/dates";
import { sendGmail, isGmailConnected } from "@/lib/google/gmail";

export type EmailResult = { status: "sent" } | { status: "skipped" } | { status: "failed"; error: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Email báo khách mới, gửi bằng Gmail API của chủ doanh nghiệp. Chưa kết nối Google thì bỏ qua. */
export async function sendLeadEmail(
  to: string[],
  lead: Lead,
  project: { title: string; slug: string } | null,
  adminUrl: string,
): Promise<EmailResult> {
  if (!(await isGmailConnected())) return { status: "skipped" };
  const rows: [string, string | null][] = [
    ["Họ tên", lead.full_name],
    ["Số điện thoại", lead.phone],
    ["Email", lead.email],
    ["Nhu cầu / lời nhắn", lead.message],
    ["Diện tích", lead.area_m2 ? `${lead.area_m2} m²` : null],
    ["Ngân sách", lead.budget_range],
    ["Dự án quan tâm", project?.title ?? null],
    ["Thời gian", formatDateTime(lead.created_at)],
    ["Nguồn", lead.source],
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1F1D1B">
<h2 style="font-weight:normal;color:#2A2420">Khách mới đăng ký tư vấn</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="color:#5E5852">${esc(k)}</td><td><b>${esc(String(v))}</b></td></tr>`)
    .join("")}</table>
<p><a href="${esc(adminUrl)}" style="display:inline-block;background:#2A2420;color:#F6F4F0;padding:10px 16px;text-decoration:none">Mở trong trang quản trị</a>
&nbsp; <a href="tel:${esc(lead.phone)}">Gọi ${esc(lead.phone)}</a></p>
<p style="color:#5E5852;font-size:12px">Email tự động từ website MINHAT Design.</p></div>`;
  try {
    await sendGmail({ to, subject: `[MINHAT] Khách mới: ${lead.full_name} – ${lead.phone}`, html });
    return { status: "sent" };
  } catch (e) {
    return { status: "failed", error: e instanceof Error ? e.message : String(e) };
  }
}
