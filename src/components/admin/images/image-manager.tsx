"use client";

import Image from "next/image";
import { useCallback, useRef, useState, useTransition } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, GripVertical, ImageUp, Loader2, MapPin, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  createImageRecordAction,
  deleteImagesAction,
  reorderImagesAction,
  setCoverAction,
  updateImageAction,
} from "@/app/admin/(panel)/du-an/image-actions";
import type { ImageWithHotspots } from "@/lib/data/admin-projects";
import { ACCEPT_ATTR, processAndUpload, validateImageFile, type UploadStage } from "@/lib/upload/process-image";
import type { ImageKind } from "@/types/database";
import { cn } from "@/lib/utils";
import { HotspotEditor } from "./hotspot-editor";

const KIND_LABEL: Record<ImageKind, string> = {
  gallery: "Thư viện",
  before: "Trước",
  after: "Sau",
  floorplan: "Mặt bằng",
};

const STAGE_LABEL: Record<UploadStage, string> = {
  convert: "Đang đọc ảnh…",
  compress: "Đang nén…",
  upload: "Đang tải lên…",
  save: "Đang lưu…",
  done: "Xong",
  error: "Lỗi",
};

interface UploadItem {
  key: string;
  name: string;
  stage: UploadStage;
  percent: number;
  error?: string;
}

const fieldClass =
  "h-8 w-full rounded border border-input bg-white px-2 text-xs text-ink outline-none focus:border-charcoal";

function ImageCard({
  image,
  isCover,
  onCover,
  onChange,
  onDelete,
  onHotspots,
}: {
  image: ImageWithHotspots;
  isCover: boolean;
  onCover: () => void;
  onChange: (patch: Partial<ImageWithHotspots>) => void;
  onDelete: () => void;
  onHotspots: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id });
  const [pending, start] = useTransition();

  const save = (patch: { alt?: string | null; caption?: string | null; kind?: ImageKind }) => {
    const next = { alt: image.alt, caption: image.caption, kind: image.kind, ...patch };
    onChange(patch);
    start(async () => {
      const r = await updateImageAction(image.id, next);
      if (!r.ok) toast.error(r.message);
    });
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-md border border-line bg-white", isDragging && "z-10 shadow-lg ring-2 ring-charcoal")}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-md bg-secondary">
        <Image src={image.storage_path} alt={image.alt ?? ""} fill sizes="240px" className="object-cover" />
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Kéo để sắp xếp (hoặc dùng phím cách + mũi tên)"
          className="absolute top-1.5 left-1.5 inline-flex size-8 cursor-grab items-center justify-center rounded bg-white/90 text-ink active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </button>
        <button
          type="button"
          onClick={onCover}
          aria-pressed={isCover}
          aria-label={isCover ? "Đang là ảnh bìa" : "Chọn làm ảnh bìa"}
          title={isCover ? "Ảnh bìa" : "Chọn làm ảnh bìa"}
          className={cn(
            "absolute top-1.5 right-1.5 inline-flex h-8 items-center gap-1 rounded px-2 text-xs",
            isCover ? "bg-walnut text-cream" : "bg-white/90 text-ink hover:bg-white",
          )}
        >
          <Star className={cn("size-3.5", isCover && "fill-current")} />
          {isCover ? "Ảnh bìa" : ""}
        </button>
        {image.image_hotspots.length > 0 && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-charcoal/80 px-1.5 py-0.5 text-[0.6875rem] text-cream">
            {image.image_hotspots.length} điểm
          </span>
        )}
        {pending && <Loader2 className="absolute right-2 bottom-2 size-4 animate-spin text-white" />}
      </div>
      <div className="grid gap-1.5 p-2">
        <label className="sr-only" htmlFor={`alt-${image.id}`}>
          Mô tả ảnh (alt)
        </label>
        <input
          id={`alt-${image.id}`}
          defaultValue={image.alt ?? ""}
          placeholder="Mô tả ảnh (alt) – bắt buộc"
          onBlur={(e) => e.target.value !== (image.alt ?? "") && save({ alt: e.target.value })}
          className={cn(fieldClass, !image.alt && "border-amber-400")}
        />
        <label className="sr-only" htmlFor={`cap-${image.id}`}>
          Chú thích
        </label>
        <input
          id={`cap-${image.id}`}
          defaultValue={image.caption ?? ""}
          placeholder="Chú thích (tuỳ chọn)"
          onBlur={(e) => e.target.value !== (image.caption ?? "") && save({ caption: e.target.value })}
          className={fieldClass}
        />
        <div className="flex items-center gap-1.5">
          <label className="sr-only" htmlFor={`kind-${image.id}`}>
            Loại ảnh
          </label>
          <select
            id={`kind-${image.id}`}
            value={image.kind}
            onChange={(e) => save({ kind: e.target.value as ImageKind })}
            className={cn(fieldClass, "flex-1")}
          >
            {(Object.keys(KIND_LABEL) as ImageKind[]).map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onHotspots}
            title="Gắn điểm sản phẩm (hotspot)"
            aria-label="Gắn điểm sản phẩm (hotspot)"
            className="inline-flex size-8 items-center justify-center rounded border border-input text-ink-muted hover:text-ink"
          >
            <MapPin className="size-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Xoá ảnh"
            aria-label="Xoá ảnh"
            className="inline-flex size-8 items-center justify-center rounded border border-input text-ink-muted hover:border-destructive hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </li>
  );
}

/** Tab "Hình ảnh" của dự án (Prompt 10). */
export function ImageManager({
  projectId,
  initialImages,
  initialCoverId,
  onImagesChange,
}: {
  projectId: string;
  initialImages: ImageWithHotspots[];
  initialCoverId: string | null;
  onImagesChange?: (images: ImageWithHotspots[]) => void;
}) {
  const [images, setImagesState] = useState(initialImages);
  const [coverId, setCoverId] = useState(initialCoverId);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [hotspotFor, setHotspotFor] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const setImages = useCallback(
    (updater: (prev: ImageWithHotspots[]) => ImageWithHotspots[]) =>
      setImagesState((prev) => {
        const next = updater(prev);
        onImagesChange?.(next);
        return next;
      }),
    [onImagesChange],
  );

  const patchUpload = (key: string, patch: Partial<UploadItem>) =>
    setUploads((u) => u.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  async function uploadOne(file: File, key: string) {
    const invalid = validateImageFile(file);
    if (invalid) return patchUpload(key, { stage: "error", error: invalid, percent: 100 });
    try {
      const { storagePath: _sp, ...up } = await processAndUpload(file, `projects/${projectId}`, (stage, percent) =>
        patchUpload(key, { stage, percent }),
      );
      void _sp;
      const r = await createImageRecordAction({ ...up, projectId });
      if (!r.ok || !r.data) throw new Error(r.ok ? "Không lưu được ảnh" : r.message);
      const rec = { ...r.data, image_hotspots: [] };
      setImages((prev) => [...prev, rec]);
      setCoverId((c) => c ?? rec.id);
      patchUpload(key, { stage: "done", percent: 100 });
      setTimeout(() => setUploads((u) => u.filter((x) => x.key !== key)), 2500);
    } catch (e) {
      console.error(e);
      patchUpload(key, { stage: "error", percent: 100, error: e instanceof Error ? e.message : "Tải lên thất bại" });
    }
  }

  async function handleFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (!files.length) return;
    const items = files.map((f) => ({ key: crypto.randomUUID(), name: f.name, stage: "convert" as UploadStage, percent: 0 }));
    setUploads((u) => [...u, ...items]);
    // Tải 2 ảnh song song để không quá tải máy yếu
    let i = 0;
    const worker = async () => {
      while (i < files.length) {
        const idx = i++;
        await uploadOne(files[idx], items[idx].key);
      }
    };
    await Promise.all([worker(), worker()]);
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = images.findIndex((i) => i.id === active.id);
    const newIndex = images.findIndex((i) => i.id === over.id);
    const next = arrayMove(images, oldIndex, newIndex);
    setImages(() => next);
    reorderImagesAction(
      projectId,
      next.map((i) => i.id),
    ).then((r) => !r.ok && toast.error(r.message));
  }

  async function remove(id: string) {
    if (!confirm("Xoá ảnh này? Ảnh sẽ bị xoá khỏi website (bản trên Google Drive chuyển vào thùng rác).")) return;
    const r = await deleteImagesAction([id]);
    if (!r.ok) return toast.error(r.message);
    setImages((prev) => prev.filter((i) => i.id !== id));
    if (coverId === id) setCoverId(null);
    toast.success(r.message);
  }

  async function makeCover(id: string) {
    setCoverId(id);
    const r = await setCoverAction(projectId, id);
    if (!r.ok) toast.error(r.message);
  }

  const missingAlt = images.filter((i) => !i.alt).length;
  const hotspotImage = images.find((i) => i.id === hotspotFor) ?? null;

  return (
    <div className="grid gap-5">
      {/* Vùng kéo thả */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragOver ? "border-charcoal bg-secondary" : "border-line bg-white",
        )}
      >
        <ImageUp className="size-8 text-ink-muted" strokeWidth={1.25} aria-hidden />
        <p className="mt-3 text-sm text-ink">Kéo thả ảnh vào đây hoặc</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 rounded-md bg-charcoal px-4 py-2 text-sm text-cream hover:bg-charcoal-700"
        >
          Chọn ảnh
        </button>
        <p className="mt-3 text-xs text-ink-muted">JPG, PNG, WebP, HEIC · tối đa 15 MB/ảnh · chọn được nhiều ảnh</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Tiến trình từng ảnh */}
      {uploads.length > 0 && (
        <ul className="grid gap-2" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.key} className="rounded-md border border-line bg-white p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate">{u.name}</span>
                <span className={cn("shrink-0 text-xs", u.stage === "error" ? "text-destructive" : "text-ink-muted")}>
                  {u.stage === "error" ? u.error : STAGE_LABEL[u.stage]}
                </span>
                {u.stage === "error" && (
                  <button
                    type="button"
                    aria-label="Ẩn"
                    onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))}
                    className="text-ink-muted hover:text-ink"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded bg-secondary" role="progressbar" aria-valuenow={u.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Tiến trình ${u.name}`}>
                <div
                  className={cn("h-full transition-[width]", u.stage === "error" ? "bg-destructive" : "bg-charcoal")}
                  style={{ width: `${u.percent}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {missingAlt > 0 && (
        <p className="flex items-center gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          {missingAlt} ảnh chưa có mô tả (alt). Mô tả giúp người khiếm thị và Google hiểu ảnh.
        </p>
      )}

      {images.length === 0 ? (
        <p className="text-center text-sm text-ink-muted">Chưa có ảnh nào.</p>
      ) : (
        <DndContext id="dnd-project-images" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {images.map((img) => (
                <ImageCard
                  key={img.id}
                  image={img}
                  isCover={coverId === img.id}
                  onCover={() => makeCover(img.id)}
                  onChange={(patch) => setImages((prev) => prev.map((i) => (i.id === img.id ? { ...i, ...patch } : i)))}
                  onDelete={() => remove(img.id)}
                  onHotspots={() => setHotspotFor(img.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <HotspotEditor
        image={hotspotImage}
        onClose={() => setHotspotFor(null)}
        onChange={(hotspots) =>
          setImages((prev) => prev.map((i) => (i.id === hotspotFor ? { ...i, image_hotspots: hotspots } : i)))
        }
      />
    </div>
  );
}
