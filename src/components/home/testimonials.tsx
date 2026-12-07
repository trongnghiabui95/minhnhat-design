"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Testimonial } from "@/lib/data/home";
import { cn } from "@/lib/utils";

/** Carousel cảm nhận khách hàng: cuộn ngang có snap (vuốt trên mobile), nút trước/sau. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const w = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
      setIndex(Math.round(el.scrollLeft / w));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  if (!items.length) return null;

  const go = (i: number) => {
    const el = track.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (el && child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  return (
    <div>
      <ul
        ref={track}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Cảm nhận khách hàng"
      >
        {items.map((t, i) => (
          <li
            key={`${t.name}-${i}`}
            className="w-full shrink-0 snap-start"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${items.length}`}
          >
            <figure className="mx-auto max-w-3xl text-center">
              {t.rating && (
                <div role="img" className="flex justify-center gap-1 text-walnut-ink" aria-label={`${t.rating} trên 5 sao`}>
                  {Array.from({ length: 5 }, (_, s) => (
                    <Star key={s} className={cn("size-4", s < t.rating! ? "fill-current" : "opacity-30")} strokeWidth={1} aria-hidden />
                  ))}
                </div>
              )}
              <blockquote className="mt-6 font-heading text-xl leading-relaxed font-light text-ink sm:text-2xl">
                “{t.content}”
              </blockquote>
              <figcaption className="mt-6 text-sm text-ink-muted">
                <span className="font-medium text-ink">{t.name}</span>
                {t.project && <> · {t.project}</>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {items.length > 1 && (
        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(Math.max(0, index - 1))}
            disabled={index === 0}
            aria-label="Cảm nhận trước"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-charcoal transition-colors hover:border-charcoal disabled:opacity-30"
          >
            <ChevronLeft className="size-5" strokeWidth={1.25} />
          </button>
          <div className="flex gap-2" aria-hidden>
            {items.map((_, i) => (
              <span key={i} className={cn("h-px w-6 transition-colors", i === index ? "bg-charcoal" : "bg-line")} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(Math.min(items.length - 1, index + 1))}
            disabled={index === items.length - 1}
            aria-label="Cảm nhận tiếp theo"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-charcoal transition-colors hover:border-charcoal disabled:opacity-30"
          >
            <ChevronRight className="size-5" strokeWidth={1.25} />
          </button>
        </div>
      )}
    </div>
  );
}
