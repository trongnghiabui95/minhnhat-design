"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImageUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField, inputClass } from "@/components/admin/form-field";
import { slugify } from "@/lib/slug";
import { ACCEPT_ATTR, processAndUpload, validateImageFile } from "@/lib/upload/process-image";
import type { Category, CategoryType } from "@/types/database";
import { cn } from "@/lib/utils";
import { deleteCategoryAction, reorderCategoriesAction, saveCategoryAction } from "./actions";

const TYPES: [CategoryType, string][] = [
  ["style", "Phong cách"],
  ["space", "Không gian"],
  ["building", "Loại công trình"],
];

function Row({ cat, usage, onEdit, onDelete }: { cat: Category; usage: number; onEdit: () => void; onDelete?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cat.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-3 bg-white px-3 py-2.5", isDragging && "z-10 shadow-lg ring-2 ring-charcoal")}
    >
      <button type="button" {...attributes} {...listeners} aria-label={`Kéo để sắp xếp ${cat.name}`} className="cursor-grab text-ink-muted">
        <GripVertical className="size-4" />
      </button>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-secondary">
        {cat.image_url && <Image src={cat.image_url} alt="" fill sizes="40px" className="object-cover" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-ink">{cat.name}</span>
        <span className="block truncate text-xs text-ink-muted">
          /{cat.slug} · {usage} dự án{cat.description ? "" : " · chưa có giới thiệu"}
        </span>
      </span>
      <button type="button" onClick={onEdit} aria-label={`Sửa ${cat.name}`} className="inline-flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-secondary hover:text-ink">
        <Pencil className="size-4" />
      </button>
      {onDelete && (
        <button type="button" onClick={onDelete} aria-label={`Xoá ${cat.name}`} className="inline-flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-destructive/10 hover:text-destructive">
          <Trash2 className="size-4" />
        </button>
      )}
    </li>
  );
}

type Editing = { id: string | null; name: string; slug: string; type: CategoryType; description: string; image_url: string | null };

export function CategoriesManager({
  categories,
  usage,
  isAdmin,
}: {
  categories: Category[];
  usage: Record<string, number>;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(categories);
  const [prev, setPrev] = useState(categories);
  if (prev !== categories) {
    setPrev(categories);
    setList(categories);
  }
  const [editing, setEditing] = useState<Editing | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = (type: CategoryType) => (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const items = list.filter((c) => c.type === type);
    const moved = arrayMove(
      items,
      items.findIndex((c) => c.id === e.active.id),
      items.findIndex((c) => c.id === e.over!.id),
    );
    setList([...list.filter((c) => c.type !== type), ...moved]);
    reorderCategoriesAction(moved.map((c) => c.id)).then((r) => !r.ok && toast.error(r.message));
  };

  const save = () => {
    if (!editing) return;
    start(async () => {
      const r = await saveCategoryAction(editing.id, {
        name: editing.name,
        slug: editing.slug,
        type: editing.type,
        description: editing.description,
        image_url: editing.image_url,
      });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        return void toast.error(r.message);
      }
      toast.success(r.message);
      setEditing(null);
      router.refresh();
    });
  };

  const remove = (c: Category) => {
    const n = usage[c.id] ?? 0;
    if (!confirm(`Xoá danh mục "${c.name}"?${n ? ` ${n} dự án đang dùng sẽ bị gỡ danh mục này (dự án không bị xoá).` : ""}`)) return;
    start(async () => {
      const r = await deleteCategoryAction(c.id);
      if (!r.ok) return void toast.error(r.message);
      toast.success(r.message);
      router.refresh();
    });
  };

  return (
    <>
      <div className="grid gap-5 xl:grid-cols-3">
        {TYPES.map(([type, label]) => {
          const items = list.filter((c) => c.type === type);
          return (
            <section key={type} className="overflow-hidden rounded-lg border border-line bg-white">
              <header className="flex items-center justify-between border-b border-line px-4 py-3">
                <h2 className="text-sm font-medium text-ink">
                  {label} <span className="text-ink-muted">({items.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false);
                    setErrors({});
                    setEditing({ id: null, name: "", slug: "", type, description: "", image_url: null });
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-xs hover:border-charcoal"
                >
                  <Plus className="size-3.5" /> Thêm
                </button>
              </header>
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-ink-muted">Chưa có.</p>
              ) : (
                <DndContext id={`dnd-categories-${type}`} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd(type)}>
                  <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                    <ul className="divide-y divide-line">
                      {items.map((c) => (
                        <Row
                          key={c.id}
                          cat={c}
                          usage={usage[c.id] ?? 0}
                          onEdit={() => {
                            setSlugTouched(true);
                            setErrors({});
                            setEditing({ id: c.id, name: c.name, slug: c.slug, type: c.type, description: c.description ?? "", image_url: c.image_url });
                          }}
                          onDelete={isAdmin ? () => remove(c) : undefined}
                        />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              )}
            </section>
          );
        })}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Sửa danh mục" : "Thêm danh mục"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <FormField id="cat-name" label="Tên" error={errors.name}>
                <input
                  id="cat-name"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: slugTouched ? editing.slug : slugify(e.target.value) })}
                  className={inputClass}
                />
              </FormField>
              <FormField id="cat-slug" label="Đường dẫn" error={errors.slug}>
                <input
                  id="cat-slug"
                  value={editing.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEditing({ ...editing, slug: e.target.value });
                  }}
                  className={cn(inputClass, "font-mono")}
                />
              </FormField>
              <FormField id="cat-type" label="Loại">
                <select id="cat-type" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as CategoryType })} className={inputClass}>
                  {TYPES.map(([t, l]) => (
                    <option key={t} value={t}>
                      {l}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField id="cat-desc" label="Đoạn giới thiệu" hint="Hiện ở trang /phong-cach/... (tốt cho SEO)">
                <textarea
                  id="cat-desc"
                  rows={5}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className={cn(inputClass, "h-auto py-2")}
                />
              </FormField>
              <div className="grid gap-1.5">
                <span className="text-sm font-medium text-ink">Ảnh đại diện</span>
                <div className="flex items-center gap-3">
                  <span className="relative size-16 overflow-hidden rounded-full bg-secondary">
                    {editing.image_url && <Image src={editing.image_url} alt="" fill sizes="64px" className="object-cover" />}
                  </span>
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-input px-3 text-sm">
                    {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />} Tải ảnh
                    <input
                      type="file"
                      accept={ACCEPT_ATTR}
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        const err = validateImageFile(f);
                        if (err) return void toast.error(err);
                        setUploading(true);
                        try {
                          const up = await processAndUpload(f, "categories");
                          setEditing((ed) => (ed ? { ...ed, image_url: up.storagePath } : ed));
                        } catch (er) {
                          toast.error(er instanceof Error ? er.message : "Tải ảnh thất bại");
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="h-10 rounded-md border border-input px-4 text-sm">
                  Huỷ
                </button>
                <button type="submit" disabled={pending || uploading} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream disabled:opacity-60">
                  {pending && <Loader2 className="size-4 animate-spin" />} Lưu
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
