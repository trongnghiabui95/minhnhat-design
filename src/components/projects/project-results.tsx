"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { DeferredImage } from "@/components/media/deferred-image";
import { ProjectCard } from "@/components/project/project-card";
import { SaveButton } from "@/components/project/save-button";
import { loadMoreImagesAction, loadMoreProjectsAction } from "@/app/actions/projects";
import type { ProjectCard as ProjectCardData } from "@/lib/data/home";
import type { MasonryImage } from "@/lib/data/projects";

function useInfinite<T>(initial: T[], total: number, load: (offset: number) => Promise<{ items: T[] }>) {
  const [items, setItems] = useState(initial);
  const [done, setDone] = useState(initial.length >= total);
  const [pending, start] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || done) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || busy.current) return;
        busy.current = true;
        start(async () => {
          const r = await load(items.length);
          setItems((prev) => {
            const seen = new Set(prev.map((x) => (x as { id: string }).id));
            const next = [...prev, ...r.items.filter((x) => !seen.has((x as { id: string }).id))];
            if (!r.items.length || next.length >= total) setDone(true);
            return next;
          });
          busy.current = false;
        });
      },
      { rootMargin: "600px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [items.length, done, load, total]);

  return { items, done, pending, sentinel };
}

function CardSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="aspect-[4/3] bg-cream-dark" />
      <div className="mt-5 h-3 w-24 bg-cream-dark" />
      <div className="mt-3 h-5 w-3/4 bg-cream-dark" />
    </div>
  );
}

export function ProjectGridResults({ initial, total, query }: { initial: ProjectCardData[]; total: number; query: string }) {
  const { items, done, pending, sentinel } = useInfinite(initial, total, (offset) => loadMoreProjectsAction(query, offset));
  return (
    <>
      <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <li key={p.id}>
            <ProjectCard project={p} showViews sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
          </li>
        ))}
        {pending && [0, 1, 2].map((i) => <li key={`sk-${i}`}><CardSkeleton /></li>)}
      </ul>
      {!done && <div ref={sentinel} className="h-px" />}
      <p className="mt-12 text-center text-sm text-ink-muted" aria-live="polite">
        Đang hiển thị {items.length} / {total} dự án
      </p>
    </>
  );
}

export function MasonryResults({ initial, total, query }: { initial: MasonryImage[]; total: number; query: string }) {
  const { items, done, pending, sentinel } = useInfinite(initial, total, (offset) => loadMoreImagesAction(query, offset));
  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
        {items.map((img) => (
          <li key={img.id} className="group relative mb-3 break-inside-avoid sm:mb-4">
            <Link href={`/du-an/${img.project.slug}`} className="block overflow-hidden bg-cream-dark">
              <span className="relative block" style={{ aspectRatio: img.width && img.height ? `${img.width}/${img.height}` : "4/3" }}>
                <DeferredImage
                  src={img.storagePath}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.03]"
                />
              </span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/80 to-transparent p-3 pt-10 text-xs text-cream opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                {img.project.title}
              </span>
            </Link>
            <SaveButton
              className="absolute top-2 right-2 size-9"
              item={{ type: "image", id: img.id, projectId: "", slug: img.project.slug, title: img.project.title, storagePath: img.storagePath, alt: img.alt }}
            />
          </li>
        ))}
      </ul>
      {pending && <p className="mt-6 text-center text-sm text-ink-muted">Đang tải thêm ảnh…</p>}
      {!done && <div ref={sentinel} className="h-px" />}
      <p className="mt-12 text-center text-sm text-ink-muted" aria-live="polite">
        {items.length} / {total} ảnh
      </p>
    </>
  );
}

export function EmptyResults({ clearHref }: { clearHref: string }) {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <p className="font-heading text-h3 font-light text-ink">Chưa có dự án phù hợp</p>
      <p className="mt-3 text-ink-muted">Thử bỏ bớt bộ lọc, hoặc kể cho chúng tôi nghe về ngôi nhà của bạn: kiến trúc sư sẽ gợi ý phương án phù hợp.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={clearHref} className="inline-flex h-11 items-center rounded-xs border border-charcoal px-6 font-heading text-xs tracking-brand-tight uppercase">
          Bỏ bộ lọc
        </Link>
        <Link href="/lien-he" className="inline-flex h-11 items-center rounded-xs bg-charcoal px-6 font-heading text-xs tracking-brand-tight text-cream uppercase">
          Liên hệ tư vấn
        </Link>
      </div>
    </div>
  );
}
