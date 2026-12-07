"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Send, X } from "lucide-react";
import { LeadForm } from "@/components/forms/lead-form";
import { useIdeabook } from "@/lib/client/ideabook";

export function IdeabookView({ hotline, hotlineTel }: { hotline: string; hotlineTel: string }) {
  const { items, remove, clear } = useIdeabook();
  const [sending, setSending] = useState(false);
  const projects = items.filter((i) => i.type === "project");
  const images = items.filter((i) => i.type === "image");

  if (!items.length) {
    return (
      <div className="mt-14 flex flex-col items-center border border-dashed border-line py-20 text-center">
        <Heart className="size-10 text-walnut-ink" strokeWidth={1} aria-hidden />
        <p className="mt-5 text-ink">Bạn chưa lưu ý tưởng nào.</p>
        <Link href="/du-an" className="mt-6 inline-flex h-11 items-center rounded-xs bg-charcoal px-6 font-heading text-xs tracking-brand-tight text-cream uppercase">
          Khám phá dự án
        </Link>
      </div>
    );
  }

  const tile = (it: (typeof items)[number]) => (
    <li key={`${it.type}-${it.id}`} className="group relative">
      <Link href={`/du-an/${it.slug}`} className="block">
        <span className="relative block aspect-[4/3] overflow-hidden bg-cream-dark">
          {it.storagePath && <Image src={it.storagePath} alt={it.alt ?? it.title} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />}
        </span>
        <span className="mt-2 block text-sm text-ink">{it.title}</span>
      </Link>
      <button
        type="button"
        onClick={() => remove(it.type, it.id)}
        aria-label={`Bỏ ${it.title} khỏi bộ sưu tập`}
        className="absolute top-2 right-2 inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white"
      >
        <X className="size-4" />
      </button>
    </li>
  );

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-3 border-y border-line py-4">
        <span className="text-sm text-ink-muted">
          {projects.length} dự án · {images.length} ảnh
        </span>
        <span className="flex-1" />
        <button type="button" onClick={() => confirm("Xoá toàn bộ bộ sưu tập?") && clear()} className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink">
          Xoá tất cả
        </button>
        <button
          type="button"
          onClick={() => setSending(true)}
          className="inline-flex h-11 items-center gap-2 rounded-xs bg-charcoal px-5 font-heading text-xs tracking-brand-tight text-cream uppercase"
        >
          <Send className="size-4" aria-hidden /> Gửi bộ sưu tập này cho kiến trúc sư
        </button>
      </div>

      {sending && (
        <section aria-labelledby="send-title" className="mt-8 bg-cream-dark p-6 sm:p-8">
          <h2 id="send-title" className="font-heading text-h3 font-light">
            Gửi {items.length} ý tưởng cho kiến trúc sư
          </h2>
          <div className="mt-6">
            <LeadForm
              idPrefix="ideabook"
              source="ideabook"
              ideabook={items.map(({ type, id, slug, title, storagePath }) => ({ type, id, slug, title, storagePath }))}
              fields={["email", "area", "budget", "message"]}
              hotline={hotline}
              hotlineTel={hotlineTel}
              submitLabel="Gửi bộ sưu tập"
            />
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section aria-labelledby="saved-projects" className="mt-12">
          <h2 id="saved-projects" className="eyebrow">
            Dự án đã lưu
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{projects.map(tile)}</ul>
        </section>
      )}
      {images.length > 0 && (
        <section aria-labelledby="saved-images" className="mt-12">
          <h2 id="saved-images" className="eyebrow">
            Ảnh đã lưu
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{images.map(tile)}</ul>
        </section>
      )}
    </div>
  );
}
