"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hiệu ứng xuất hiện nhẹ khi cuộn tới (mờ → rõ, trượt lên 16px), viết bằng CSS + IntersectionObserver
 * để trang công khai không phải tải framer-motion (giữ Lighthouse cao).
 * CSS ở globals.css ([data-reveal]); prefers-reduced-motion hoặc tắt JS => hiện ngay.
 */
let observer: IntersectionObserver | null = null;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.reveal = "shown";
            observer?.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
  }
  return observer;
}

export function Reveal({
  children,
  className,
  delay = 0,
  as: Comp = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.dataset.reveal = "shown";
      return;
    }
    const obs = getObserver();
    obs.observe(el);
    return () => obs.unobserve(el);
  }, []);

  return (
    <Comp
      ref={ref as never}
      data-reveal="hidden"
      className={className}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </Comp>
  );
}
