"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/server";
import { SETTINGS, SETTING_KEYS, type SettingKey } from "@/lib/validation/settings";
import { escapeHtml, isTelegramConfigured, sendTelegram } from "@/lib/notify/telegram";
import type { Json } from "@/types/database";

export async function saveSettingAction(key: SettingKey, value: unknown): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    if (!SETTING_KEYS.includes(key)) return { ok: false, message: "Mục cài đặt không hợp lệ." };
    const def = SETTINGS[key];
    const parsed = def.schema.safeParse(value);
    if (!parsed.success) {
      const i = parsed.error.issues[0];
      return { ok: false, message: `${i.path.join(" › ") ? i.path.join(" › ") + ": " : ""}${i.message}` };
    }
    let data = parsed.data as Record<string, unknown> | unknown[];
    // Hotline: lưu thêm dạng số để dùng cho tel:
    if (key === "contact") {
      const c = data as { hotline: string };
      data = { ...c, hotline_tel: c.hotline.replace(/[^\d+]/g, "") };
    }
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value_json: data as Json, is_public: def.isPublic }, { onConflict: "key" });
    if (error) throw error;
    await logActivity(session.userId, "update", "settings", key);
    revalidateTag(CACHE_TAGS.siteSettings);
    revalidatePath("/", "layout");
    return { ok: true, message: "Đã lưu." };
  });
}

/** Gửi tin thử tới các chat ID Telegram đang nhập (chưa cần lưu). */
export async function sendTestTelegramAction(chatIds: string[]): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    if (!isTelegramConfigured()) {
      return { ok: false, message: "Chưa có TELEGRAM_BOT_TOKEN trên Netlify (xem hướng dẫn trong README)." };
    }
    const n = await sendTelegram(
      chatIds,
      `✅ <b>Tin thử từ website MINHAT Design</b>\nNgười gửi: ${escapeHtml(session.profile.full_name ?? session.email ?? "admin")}\nNếu bạn nhận được tin này, thông báo khách mới sẽ về đây.`,
    );
    return { ok: true, message: `Đã gửi tới ${n} chat.` };
  });
}
