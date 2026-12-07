"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Watermark } from "@/components/project/watermark";
import { imageUrl } from "@/lib/image-loader";

export interface LightboxImage {
  id: string;
  storage_path: string;
  alt: string | null;
  caption: string | null;
}

/**
 * Xem ảnh toàn màn hình: phím ← → để chuyển, Esc để đóng, vuốt trên điện thoại,
 * bấm đúp / nút kính lúp để phóng to (kéo để di chuyển khi đang phóng to).
 */
export default function Lightbox({
  images,
  index,
  onIndex,
  onClose,
  watermark,
}: {
  images: LightboxImage[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
  watermark?: boolean;
}) {
  const [zoom, setZoom] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const open = index !== null;
  const img = open ? images[index] : null;

  const go = useCallback(
    (d: number) => {
      if (index === null) return;
      setZoom(false);
      setPan({ x: 0, y: 0 });
      onIndex((index + d + images.length) % images.length);
    },
    [index, images.length, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, go]);

  // Tải trước ảnh kế bên
  useEffect(() => {
    if (index === null) return;
    for (const d of [1, -1]) {
      const n = images[(index + d + images.length) % images.length];
      if (n) {
        const pre = new window.Image();
        pre.src = imageUrl(n.storage_path, 2560);
      }
    }
  }, [index, images]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && (setZoom(false), onClose())}>
      <DialogContent
        showCloseButton={false}
        className="max-h-none w-screen max-w-none gap-0 rounded-none border-0 bg-charcoal-900/97 p-0 text-cream sm:max-w-none"
        style={{ height: "100dvh" }}
      >
        <DialogTitle className="sr-only">{img?.alt ?? "Ảnh dự án"}</DialogTitle>
        <DialogDescription className="sr-only">Dùng phím mũi tên để chuyển ảnh, Esc để đóng.</DialogDescription>
        {img && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3 text-sm text-silver-light">
              <span aria-live="polite">
                {index! + 1} / {images.length}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setZoom((z) => !z);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label={zoom ? "Thu nhỏ" : "Phóng to"}
                  className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10"
                >
                  {zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
                </button>
                <button type="button" onClick={onClose} aria-label="Đóng" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10">
                  <X className="size-6" />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 touch-none overflow-hidden select-none"
              onDoubleClick={() => {
                setZoom((z) => !z);
                setPan({ x: 0, y: 0 });
              }}
              onPointerDown={(e) => {
                drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                const dx = e.clientX - d.x;
                const dy = e.clientY - d.y;
                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true;
                if (zoom) setPan({ x: d.px + dx, y: d.py + dy });
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                drag.current = null;
                if (!d || zoom) return;
                const dx = e.clientX - d.x;
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); // vuốt trái/phải
              }}
            >
              <div
                className="absolute inset-0 transition-transform duration-200"
                style={{ transform: zoom ? `translate(${pan.x}px, ${pan.y}px) scale(2)` : undefined, cursor: zoom ? "grab" : "zoom-in" }}
              >
                <Image key={img.id} src={img.storage_path} alt={img.alt ?? ""} fill sizes="100vw" className="object-contain" priority draggable={false} />
                {watermark && <Watermark />}
              </div>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Ảnh trước"
                className="absolute top-1/2 left-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 hover:bg-black/50 sm:inline-flex"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Ảnh tiếp"
                className="absolute top-1/2 right-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 hover:bg-black/50 sm:inline-flex"
              >
                <ChevronRight className="size-6" />
              </button>
            </div>

            <p className="min-h-14 px-4 py-4 text-center text-sm text-silver-light">{img.caption || img.alt}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
