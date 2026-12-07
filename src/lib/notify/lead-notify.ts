import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { formatDateTime } from "@/lib/dates";
import { escapeHtml, isTelegramConfigured, sendTelegram } from "@/lib/notify/telegram";
import { sendLeadEmail, type EmailResult } from "@/lib/notify/lead-email";

export const MAX_NOTIFY_ATTEMPTS = 5;

type Channel = "email" | "telegram";
export interface NotifyResult {
  email: "sent" | "skipped" | "failed";
  telegram: "sent" | "skipped" | "failed";
  errors: string[];
}

/**
 * Gửi thông báo khách mới tới chủ doanh nghiệp (Gmail + Telegram).
 * Gọi SAU khi đã lưu khách (không làm chậm / hỏng việc lưu). Kênh nào lỗi thì
 * xếp việc "notify.lead" vào hàng đợi để thử lại (tối đa 5 lần, chờ tăng dần).
 */
export async function notifyNewLead(leadId: string, attempt = 1): Promise<NotifyResult> {
  const result: NotifyResult = { email: "skipped", telegram: "skipped", errors: [] };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn("[notify] Thiếu SUPABASE_SERVICE_ROLE_KEY: chưa gửi được thông báo khách mới");
    return result;
  }
  const admin = createAdminClient();
  const [{ data: lead }, { data: setting }] = await Promise.all([
    admin.from("leads").select("*, projects(title, slug)").eq("id", leadId).maybeSingle(),
    admin.from("site_settings").select("value_json").eq("key", "notifications").maybeSingle(),
  ]);
  if (!lead) return result;
  const cfg = (setting?.value_json ?? {}) as { emails?: string[]; telegram_chat_ids?: string[] };
  const project = (lead as unknown as { projects: { title: string; slug: string } | null }).projects;
  const adminUrl = `${siteUrl}/admin/khach-hang/${lead.id}`;

  // Telegram
  if (!lead.notified_telegram && isTelegramConfigured() && cfg.telegram_chat_ids?.length) {
    const lines = [
      `🔔 <b>Khách mới đăng ký tư vấn</b>`,
      `<b>${escapeHtml(lead.full_name)}</b> · ${escapeHtml(lead.phone)}`,
      lead.message ? `📝 ${escapeHtml(lead.message.slice(0, 500))}` : null,
      lead.area_m2 ? `📐 ${lead.area_m2} m²` : null,
      lead.budget_range ? `💰 ${escapeHtml(lead.budget_range)}` : null,
      project ? `🏠 Quan tâm: ${escapeHtml(project.title)}` : null,
      lead.email ? `✉️ ${escapeHtml(lead.email)}` : null,
      `🕒 ${formatDateTime(lead.created_at)} · nguồn: ${escapeHtml(lead.source ?? "web")}`,
    ].filter(Boolean);
    try {
      await sendTelegram(cfg.telegram_chat_ids, lines.join("\n"), [
        { text: "Mở trong trang quản trị", url: adminUrl },
        { text: "Nhắn Zalo cho khách", url: `https://zalo.me/${lead.phone}` },
      ]);
      result.telegram = "sent";
    } catch (e) {
      result.telegram = "failed";
      result.errors.push(`Telegram: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // Email (Gmail API bằng tài khoản Google của chủ, kết nối ở /admin/dong-bo)
  if (!lead.notified_email && cfg.emails?.length) {
    const r: EmailResult = await sendLeadEmail(cfg.emails, lead, project, adminUrl);
    if (r.status === "sent") result.email = "sent";
    else if (r.status === "failed") {
      result.email = "failed";
      result.errors.push(`Email: ${r.error}`);
    }
  }

  const patch: Partial<Record<`notified_${Channel}`, boolean>> = {};
  if (result.email === "sent") patch.notified_email = true;
  if (result.telegram === "sent") patch.notified_telegram = true;
  if (Object.keys(patch).length) await admin.from("leads").update(patch).eq("id", lead.id);

  if (result.errors.length) {
    console.error(`[notify] Lần ${attempt}:`, result.errors.join(" | "));
    if (attempt < MAX_NOTIFY_ATTEMPTS) {
      const delayMin = 2 ** attempt; // 2, 4, 8, 16 phút
      await admin.from("sync_jobs").insert({
        type: "notify.lead",
        payload: { id: lead.id, attempt: attempt + 1 },
        run_after: new Date(Date.now() + delayMin * 60_000).toISOString(),
        last_error: result.errors.join(" | ").slice(0, 1000),
      });
    }
  }
  return result;
}
