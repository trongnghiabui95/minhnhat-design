"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Expand } from "lucide-react";
import { DeferredImage } from "@/components/media/deferred-image";
import { SaveButton } from "@/components/project/save-button";
import { Watermark } from "@/components/project/watermark";
import type { LightboxImage } from "@/components/project/lightbox";
import { cn } from "@/lib/utils";

// Lightbox chỉ tải khi người xem bấm mở ảnh
const Lightbox = dynamic(() => import("@/components/project/lightbox"), { ssr: false });

/** Lưới ảnh dự án, bấm mở xem toàn màn hình. */
export function Gallery({
  images,
  project,
  watermark,
  layout = "grid",
}: {
  images: LightboxImage[];
  project: { id: string; slug: string; title: string };
  watermark?: boolean;
  layout?: "grid" | "single";
}) {
  const [index, setIndex] = useState<number | null>(null);
  if (!images.length) return null;
  return (
    <>
      <ul className={cn("grid gap-3 sm:gap-4", layout === "grid" ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
        {images.map((img, i) => (
          <li key={img.id} className={cn("group relative", layout === "grid" && i % 5 === 0 && "col-span-2")}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="relative block w-full overflow-hidden bg-cream-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
              aria-label={`Xem lớn: ${img.alt ?? `ảnh ${i + 1}`}`}
            >
              <span className={cn("relative block", layout === "grid" && i % 5 === 0 ? "aspect-[2/1]" : "aspect-[4/3]")}>
                <DeferredImage
                  src={img.storage_path}
                  alt={img.alt ?? ""}
                  fill
                  sizes={layout === "grid" ? (i % 5 === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw") : "100vw"}
                  className="object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.03]"
                />
                {watermark && <Watermark />}
              </span>
              <span className="absolute top-3 left-3 inline-flex size-9 items-center justify-center rounded-full bg-white/85 text-charcoal opacity-0 transition-opacity group-hover:opacity-100">
                <Expand className="size-4" aria-hidden />
              </span>
            </button>
            {img.caption && <p className="mt-2 text-xs text-ink-muted">{img.caption}</p>}
            <SaveButton
              className="absolute top-3 right-3 size-9 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
              item={{ type: "image", id: img.id, projectId: "", slug: project.slug, title: project.title, storagePath: img.storage_path, alt: img.alt ?? undefined }}
            />
          </li>
        ))}
      </ul>
      {index !== null && <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} watermark={watermark} />}
    </>
  );
}
