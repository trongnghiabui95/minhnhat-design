import "server-only";

/**
 * Gửi tin Telegram qua Bot API (miễn phí). Token bot ở biến môi trường TELEGRAM_BOT_TOKEN
 * (tạo bằng @BotFather); danh sách chat ID nhận tin lưu ở site_settings.notifications.
 */
export function isTelegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

/** Thoát ký tự cho parse_mode HTML. */
export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export interface TelegramButton {
  text: string;
  url: string;
}

/** Gửi tới nhiều chat ID; trả về số chat gửi thành công. Ném lỗi nếu tất cả đều thất bại. */
export async function sendTelegram(chatIds: string[], html: string, buttons: TelegramButton[] = []): Promise<number> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("Chưa cấu hình TELEGRAM_BOT_TOKEN");
  const ids = [...new Set(chatIds.map((c) => c.trim()).filter(Boolean))];
  if (!ids.length) throw new Error("Chưa có chat ID nhận thông báo");

  let ok = 0;
  const errors: string[] = [];
  for (const chat_id of ids) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id,
          text: html,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          ...(buttons.length ? { reply_markup: { inline_keyboard: [buttons.map((b) => ({ text: b.text, url: b.url }))] } } : {}),
        }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
      if (res.ok && body.ok) ok++;
      else errors.push(`${chat_id}: ${body.description ?? res.status}`);
    } catch (e) {
      errors.push(`${chat_id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (ok === 0) throw new Error(`Gửi Telegram thất bại – ${errors.join("; ")}`);
  if (errors.length) console.error("[telegram] Một số chat gửi lỗi:", errors);
  return ok;
}
