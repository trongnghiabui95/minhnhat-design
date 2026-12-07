"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteHotspotAction, saveHotspotAction } from "@/app/admin/(panel)/du-an/image-actions";
import type { ImageWithHotspots } from "@/lib/data/admin-projects";
import type { ImageHotspot } from "@/types/database";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const field = "h-9 w-full rounded border border-input bg-white px-2.5 text-sm outline-none focus:border-charcoal";

type Draft = Omit<ImageHotspot, "id" | "created_at"> & { id?: string };

/**
 * Trình gắn hotspot: bấm lên ảnh để đặt chấm, kéo chấm để di chuyển,
 * nhập nhãn / mô tả / link sản phẩm.
 */
export function HotspotEditor({
  image,
  onClose,
  onChange,
}: {
  image: ImageWithHotspots | null;
  onClose: () => void;
  onChange: (hotspots: ImageHotspot[]) => void;
}) {
  const [spots, setSpots] = useState<ImageHotspot[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ id: string; moved: boolean } | null>(null);

  useEffect(() => {
    setSpots(image?.image_hotspots ?? []);
    setDraft(null);
  }, [image]);

  const pos = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    return {
      x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    };
  };

  const update = (next: ImageHotspot[]) => {
    setSpots(next);
    onChange(next);
  };

  async function persist(d: Draft) {
    if (!image) return;
    if (!d.label.trim()) return toast.error("Nhập nhãn cho điểm.");
    setSaving(true);
    const r = await saveHotspotAction({ ...d, image_id: image.id });
    setSaving(false);
    if (!r.ok || !r.data) return toast.error(r.ok ? "Không lưu được" : r.message);
    const saved = r.data;
    update(d.id ? spots.map((s) => (s.id === saved.id ? saved : s)) : [...spots, saved]);
    setDraft(null);
    toast.success("Đã lưu điểm.");
  }

  async function remove(id: string) {
    const r = await deleteHotspotAction(id);
    if (!r.ok) return toast.error(r.message);
    update(spots.filter((s) => s.id !== id));
    setDraft(null);
  }

  return (
    <Dialog open={!!image} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Gắn điểm sản phẩm (hotspot)</DialogTitle>
          <DialogDescription>Bấm lên ảnh để thêm điểm. Kéo chấm để di chuyển, bấm chấm để sửa.</DialogDescription>
        </DialogHeader>
        {image && (
          <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
            <div
              ref={box}
              className="relative aspect-[4/3] w-full cursor-crosshair overflow-hidden rounded bg-secondary select-none"
              onClick={(e) => {
                if (dragging.current) return;
                const p = pos(e);
                setDraft({ image_id: image.id, x_percent: p.x, y_percent: p.y, label: "", description: "", product_url: "" });
              }}
              onPointerMove={(e) => {
                const d = dragging.current;
                if (!d) return;
                d.moved = true;
                const p = pos(e);
                setSpots((s) => s.map((x) => (x.id === d.id ? { ...x, x_percent: p.x, y_percent: p.y } : x)));
              }}
              onPointerUp={() => {
                const d = dragging.current;
                setTimeout(() => (dragging.current = null), 0);
                if (!d) return;
                const spot = spots.find((s) => s.id === d.id);
                if (d.moved && spot) {
                  saveHotspotAction({ ...spot }).then((r) => {
                    if (!r.ok) toast.error(r.message);
                    else onChange(spots);
                  });
                } else if (spot) setDraft({ ...spot });
              }}
            >
              <Image src={image.storage_path} alt={image.alt ?? ""} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-contain" draggable={false} />
              {spots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Điểm: ${s.label}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    (e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);
                    dragging.current = { id: s.id, moved: false };
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.key === "Enter" && setDraft({ ...s })}
                  style={{ left: `${s.x_percent}%`, top: `${s.y_percent}%` }}
                  className={cn(
                    "absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-move rounded-full border-2 border-white bg-walnut shadow",
                    draft?.id === s.id && "ring-2 ring-charcoal",
                  )}
                />
              ))}
              {draft && !draft.id && (
                <span
                  style={{ left: `${draft.x_percent}%`, top: `${draft.y_percent}%` }}
                  className="pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border-2 border-white bg-charcoal"
                />
              )}
            </div>

            <div>
              {draft ? (
                <form
                  className="grid gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    persist(draft);
                  }}
                >
                  <p className="text-sm font-medium">{draft.id ? "Sửa điểm" : "Điểm mới"}</p>
                  <label className="grid gap-1 text-sm">
                    Nhãn
                    <input autoFocus className={field} value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Ghế bành bouclé" />
                  </label>
                  <label className="grid gap-1 text-sm">
                    Mô tả
                    <textarea className={cn(field, "h-20 py-2")} value={draft.description ?? ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                  </label>
                  <label className="grid gap-1 text-sm">
                    Link sản phẩm
                    <input className={field} value={draft.product_url ?? ""} onChange={(e) => setDraft({ ...draft, product_url: e.target.value })} placeholder="https://…" />
                  </label>
                  <div className="flex gap-2">
                    <button type="submit" disabled={saving} className="inline-flex h-9 items-center gap-2 rounded bg-charcoal px-3 text-sm text-cream disabled:opacity-60">
                      {saving && <Loader2 className="size-4 animate-spin" />} Lưu điểm
                    </button>
                    <button type="button" onClick={() => setDraft(null)} className="h-9 rounded border border-input px-3 text-sm">
                      Huỷ
                    </button>
                    {draft.id && (
                      <button type="button" onClick={() => remove(draft.id!)} aria-label="Xoá điểm" className="ml-auto inline-flex size-9 items-center justify-center rounded border border-input text-destructive">
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <ul className="grid gap-2 text-sm">
                  {spots.length === 0 && <li className="text-ink-muted">Chưa có điểm nào.</li>}
                  {spots.map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => setDraft({ ...s })} className="w-full rounded border border-line px-3 py-2 text-left hover:border-charcoal">
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
