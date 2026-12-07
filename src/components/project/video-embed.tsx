"use client";

import { useState } from "react";
import { Play, Rotate3d } from "lucide-react";

/**
 * Khung video/tour chỉ tải iframe khi người xem bấm (không làm chậm trang).
 */
export function LazyEmbed({
  src,
  title,
  thumbnail,
  kind = "video",
}: {
  src: string;
  title: string;
  thumbnail?: string;
  kind?: "video" | "tour";
}) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-charcoal-900">
      {on ? (
        <iframe
          src={src}
          title={title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 flex size-full items-center justify-center" aria-label={`Phát: ${title}`}>
          {thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbnail} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-80 transition-opacity group-hover:opacity-95" />
          )}
          <span className="relative inline-flex items-center gap-3 rounded-full bg-cream/95 px-6 py-3 font-heading text-xs tracking-brand-tight text-charcoal uppercase shadow-lg">
            {kind === "tour" ? <Rotate3d className="size-5" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
            {kind === "tour" ? "Xem tour 360°" : "Xem video"}
          </span>
        </button>
      )}
    </div>
  );
}
