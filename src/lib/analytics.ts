/**
 * Sự kiện Google Analytics 4 (Prompt 13): submit_lead, click_zalo, click_call, save_idea, use_estimator.
 * Không có NEXT_PUBLIC_GA_ID thì không làm gì. Không gửi thông tin cá nhân (tên, SĐT).
 */
type EventName = "submit_lead" | "click_zalo" | "click_call" | "save_idea" | "use_estimator";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: EventName, params: Record<string, string | number | undefined> = {}) {
  try {
    if (typeof window !== "undefined" && window.gtag) window.gtag("event", event, params);
  } catch {
    /* bỏ qua */
  }
}
