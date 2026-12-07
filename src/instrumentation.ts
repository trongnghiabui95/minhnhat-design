/**
 * Giám sát lỗi phía server bằng Sentry (gói Developer miễn phí). Chỉ bật khi có NEXT_PUBLIC_SENTRY_DSN.
 * Mặc định Sentry không gửi thông tin cá nhân (IP, cookie).
 */
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.init({
    dsn,
    environment: process.env.CONTEXT ?? process.env.NODE_ENV,
    tracesSampleRate: 0,
  });
}

export async function onRequestError(...args: unknown[]) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  // @ts-expect-error – chữ ký do Next.js truyền vào khớp với Sentry
  return Sentry.captureRequestError(...args);
}
