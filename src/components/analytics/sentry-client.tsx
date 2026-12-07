"use client";

import { useEffect } from "react";

const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

/** Sentry phía trình duyệt: nạp khi trình duyệt rảnh, không làm chậm lúc tải trang. */
export function SentryClient() {
  useEffect(() => {
    if (!DSN) return;
    const start = () =>
      import("@sentry/nextjs").then((Sentry) =>
        Sentry.init({ dsn: DSN, tracesSampleRate: 0, environment: process.env.NODE_ENV }),
      );
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(start);
    else setTimeout(start, 3000);
  }, []);
  return null;
}
