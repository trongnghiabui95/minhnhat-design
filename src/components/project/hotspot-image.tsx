"use client";

import { ExternalLink, Plus } from "lucide-react";
import { DeferredImage } from "@/components/media/deferred-image";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Watermark } from "@/components/project/watermark";
import type { DetailImage } from "@/lib/data/project-detail";

/** Ảnh có các điểm sản phẩm: bấm chấm tròn để xem tên, mô tả, link. */
export function HotspotImage({ image, watermark }: { image: DetailImage; watermark?: boolean }) {
  return (
    <figure>
      <div className="relative aspect-[3/2] overflow-hidden bg-cream-dark">
        <DeferredImage src={image.storage_path} alt={image.alt ?? ""} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        {watermark && <Watermark />}
        {image.hotspots.map((h, i) => (
          <Popover key={h.id}>
            <PopoverTrigger
              aria-label={`Chi tiết: ${h.label}`}
              style={{ left: `${h.x_percent}%`, top: `${h.y_percent}%` }}
              className="absolute z-[2] inline-flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-charcoal/70 text-white shadow-lg backdrop-blur-sm transition-transform hover:scale-110 data-[state=open]:bg-walnut"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/40 motion-reduce:hidden" style={{ animationDelay: `${i * 0.3}s`, animationDuration: "2.4s" }} />
              <Plus className="relative size-4" aria-hidden />
            </PopoverTrigger>
            <PopoverContent className="w-64 rounded-xs p-4">
              <p className="font-medium text-ink">{h.label}</p>
              {h.description && <p className="mt-1.5 text-sm text-ink-muted">{h.description}</p>}
              {h.product_url && /^https?:\/\//.test(h.product_url) && (
                <a href={h.product_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex items-center gap-1 text-sm text-walnut-ink underline underline-offset-4">
                  Xem sản phẩm <ExternalLink className="size-3.5" aria-hidden />
                </a>
              )}
            </PopoverContent>
          </Popover>
        ))}
      </div>
      {image.caption && <figcaption className="mt-2 text-xs text-ink-muted">{image.caption}</figcaption>}
    </figure>
  );
}
