import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { escapeHtml, isTelegramConfigured, sendTelegram } from "@/lib/notify/telegram";

/** Hạn mức gói miễn phí (Supabase Free, Netlify Free). */
export const LIMITS = {
  dbBytes: 500 * 1024 ** 2,
  storageBytes: 1024 ** 3,
  netlifyBandwidthBytes: 100 * 1024 ** 3,
};

export interface UsageItem {
  key: "db" | "storage" | "netlify";
  label: string;
  used: number;
  limit: number;
  percent: number;
}

/** Băng thông Netlify tháng này (cần NETLIFY_API_TOKEN + NETLIFY_ACCOUNT_SLUG; không có thì bỏ qua). */
async function netlifyBandwidth(): Promise<UsageItem | null> {
  const token = process.env.NETLIFY_API_TOKEN;
  const account = process.env.NETLIFY_ACCOUNT_SLUG;
  if (!token || !account) return null;
  try {
    const res = await fetch(`https://api.netlify.com/api/v1/accounts/${encodeURIComponent(account)}/bandwidth`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const b = (await res.json()) as { used?: number; included?: number };
    const limit = b.included || LIMITS.netlifyBandwidthBytes;
    return { key: "netlify", label: "Băng thông Netlify (tháng)", used: b.used ?? 0, limit, percent: ((b.used ?? 0) / limit) * 100 };
  } catch {
    return null;
  }
}

export async function getFreeTierUsage(): Promise<UsageItem[]> {
  const { data, error } = await createAdminClient().rpc("free_tier_usage");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  const base: UsageItem[] = [
    { key: "db", label: "Cơ sở dữ liệu Supabase", used: Number(row?.db_bytes ?? 0), limit: LIMITS.dbBytes, percent: 0 },
    { key: "storage", label: "Storage ảnh Supabase", used: Number(row?.storage_bytes ?? 0), limit: LIMITS.storageBytes, percent: 0 },
  ];
  const items: UsageItem[] = base.map((i) => ({ ...i, percent: (i.used / i.limit) * 100 }));
  const nf = await netlifyBandwidth();
  if (nf) items.push(nf);
  return items;
}

/** Kiểm tra hạn mức; vượt 80% thì nhắn Telegram cho chủ doanh nghiệp. */
export async function checkFreeTierUsage({ alert }: { alert: boolean }) {
  const items = await getFreeTierUsage();
  const over = items.filter((i) => i.percent >= 80);
  if (alert && over.length && isTelegramConfigured()) {
    const { data } = await createAdminClient().from("site_settings").select("value_json").eq("key", "notifications").maybeSingle();
    const chats = (data?.value_json as { telegram_chat_ids?: string[] } | null)?.telegram_chat_ids ?? [];
    if (chats.length) {
      const lines = over.map((i) => `• ${escapeHtml(i.label)}: ${i.percent.toFixed(0)}% (${(i.used / 1024 ** 2).toFixed(0)} / ${(i.limit / 1024 ** 2).toFixed(0)} MB)`);
      await sendTelegram(chats, `⚠️ <b>Website MINHAT sắp hết hạn mức miễn phí</b>\n${lines.join("\n")}\nXoá ảnh không dùng ở Thư viện ảnh hoặc cân nhắc nâng gói.`).catch((e) =>
        console.error("[usage] Không gửi được cảnh báo", e),
      );
    }
  }
  return items;
}
