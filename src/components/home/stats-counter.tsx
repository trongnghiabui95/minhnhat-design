"use client";

import { useEffect, useRef, useState } from "react";
import type { StatItem } from "@/lib/data/home";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

function Counter({ value, suffix, start }: { value: number; suffix: string; start: boolean }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    const duration = 1600;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, value]);

  return (
    <>
      {/* Trình đọc màn hình đọc số cuối cùng, không đọc số đang chạy */}
      <span aria-hidden>
        {formatNumber(display)}
        {suffix}
      </span>
      <span className="sr-only">
        {formatNumber(value)}
        {suffix}
      </span>
    </>
  );
}

/** Số liệu uy tín: đếm tăng khi cuộn tới (số liệu sửa trong admin → site_settings.stats). */
export function StatsCounter({ stats }: { stats: StatItem[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  if (!stats.length) return null;
  return (
    <section aria-label="Số liệu" className="bg-charcoal text-cream">
      <div className="container-site py-16 sm:py-20">
        <dl ref={ref} className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                "flex flex-col-reverse items-center border-silver/20 px-2 text-center lg:border-l lg:first:border-l-0",
                i % 2 === 1 && "border-l",
              )}
            >
              <dt className="mt-3 font-heading text-[0.6875rem] font-normal tracking-brand text-silver uppercase">{s.label}</dt>
              <dd className="font-heading text-4xl font-light tabular-nums text-cream sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} start={inView} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
