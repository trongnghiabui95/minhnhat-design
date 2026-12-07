"use client";

import { DeferredImage as Image } from "@/components/media/deferred-image";
import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import type { ImageRef } from "@/lib/data/home";

/**
 * Thanh trượt Trước/Sau. Kéo bằng chuột/cảm ứng ở bất kỳ đâu trên ảnh,
 * hoặc dùng phím mũi tên (input range ẩn, đầy đủ hỗ trợ trình đọc màn hình).
 */
export function BeforeAfterSlider({
  before,
  after,
  sizes = "(min-width: 1280px) 1200px, 100vw",
}: {
  before: ImageRef;
  after: ImageRef;
  sizes?: string;
}) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = useCallback((clientX: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <div
      ref={box}
      className="relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y overflow-hidden bg-cream-dark select-none sm:aspect-[16/9]"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      {/* Sau (nền) */}
      <Image src={after.storagePath} alt={after.alt} fill sizes={sizes} className="object-cover" draggable={false} />
      {/* Trước (cắt theo vị trí thanh trượt) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before.storagePath} alt={before.alt} fill sizes={sizes} className="object-cover" draggable={false} />
      </div>

      <span className="pointer-events-none absolute top-4 left-4 bg-charcoal/80 px-3 py-1.5 font-heading text-[0.625rem] tracking-brand text-cream uppercase">
        Trước
      </span>
      <span className="pointer-events-none absolute top-4 right-4 bg-cream/90 px-3 py-1.5 font-heading text-[0.625rem] tracking-brand text-charcoal uppercase">
        Sau
      </span>

      {/* Đường chia + tay nắm */}
      <div className="pointer-events-none absolute inset-y-0 w-px bg-cream" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream bg-charcoal/70 text-cream backdrop-blur-sm">
          <ChevronsLeftRight className="size-5" strokeWidth={1.25} aria-hidden />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Kéo để so sánh trước và sau"
        aria-valuetext={`Hiện ${Math.round(pos)}% ảnh trước cải tạo`}
        className="peer pointer-events-none absolute inset-0 size-full opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 ring-charcoal ring-inset peer-focus-visible:ring-2" aria-hidden />
    </div>
  );
}
