"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteImagesAction, deleteOrphanFilesAction } from "@/app/admin/(panel)/du-an/image-actions";
import { inputClass } from "@/components/admin/form-field";
import { cn } from "@/lib/utils";

export interface LibraryImage {
  id: string;
  storage_path: string;
  alt: string | null;
  caption: string | null;
  kind: string;
  width: number | null;
  height: number | null;
  created_at: string;
  project_id: string;
  project: string;
}

export function MediaLibrary({
  images,
  orphans,
}: {
  images: LibraryImage[];
  orphans: { name: string; bytes: number; created_at: string }[];
}) {
  const router = useRouter();
  const [project, setProject] = useState("all");
  const [missingAlt, setMissingAlt] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, start] = useTransition();
  const [limit, setLimit] = useState(60);

  const projects = useMemo(() => {
    const m = new Map<string, string>();
    for (const i of images) m.set(i.project_id, i.project);
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], "vi"));
  }, [images]);

  const list = useMemo(
    () => images.filter((i) => (project === "all" || i.project_id === project) && (!missingAlt || !i.alt)),
    [images, project, missingAlt],
  );

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const removeSelected = () => {
    if (!confirm(`Xoá ${selected.size} ảnh đã chọn khỏi website?`)) return;
    start(async () => {
      const r = await deleteImagesAction([...selected]);
      if (!r.ok) return void toast.error(r.message);
      toast.success(r.message);
      setSelected(new Set());
      router.refresh();
    });
  };

  const removeOrphans = () => {
    const mb = (orphans.reduce((s, o) => s + Number(o.bytes), 0) / 1024 / 1024).toFixed(1);
    if (!confirm(`Xoá ${orphans.length} file không còn dùng (${mb} MB)? Không khôi phục được.`)) return;
    start(async () => {
      const r = await deleteOrphanFilesAction(orphans.map((o) => o.name));
      if (!r.ok) return void toast.error(r.message);
      toast.success(r.message);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-5">
      {orphans.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>
            Có {orphans.length} file ảnh không còn dùng (tải lên dở dang hoặc xoá sót), chiếm{" "}
            {(orphans.reduce((s, o) => s + Number(o.bytes), 0) / 1024 / 1024).toFixed(1)} MB.
          </span>
          <button type="button" onClick={removeOrphans} disabled={pending} className="rounded-md border border-amber-400 bg-white px-3 py-1.5">
            Xoá file không dùng
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center">
        <select aria-label="Lọc theo dự án" value={project} onChange={(e) => setProject(e.target.value)} className={cn(inputClass, "sm:w-72")}>
          <option value="all">Mọi dự án</option>
          {projects.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={missingAlt} onChange={(e) => setMissingAlt(e.target.checked)} className="size-4 accent-charcoal" />
          Chỉ ảnh chưa có mô tả (alt)
        </label>
        <span className="flex-1" />
        {selected.size > 0 && (
          <button type="button" onClick={removeSelected} disabled={pending} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-destructive/40 px-3 text-sm text-destructive">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Xoá {selected.size} ảnh
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-muted">Không có ảnh phù hợp.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {list.slice(0, limit).map((img) => (
            <li key={img.id} className={cn("overflow-hidden rounded-md border bg-white", selected.has(img.id) ? "border-charcoal ring-2 ring-charcoal" : "border-line")}>
              <label className="relative block aspect-[4/3] cursor-pointer bg-secondary">
                <Image src={img.storage_path} alt={img.alt ?? ""} fill sizes="200px" className="object-cover" />
                <input
                  type="checkbox"
                  checked={selected.has(img.id)}
                  onChange={() => toggle(img.id)}
                  aria-label={`Chọn ảnh ${img.alt ?? img.id}`}
                  className="absolute top-2 left-2 size-4 accent-charcoal"
                />
                {!img.alt && <span className="absolute right-1.5 bottom-1.5 rounded bg-amber-400 px-1.5 text-[0.625rem] text-ink">Thiếu alt</span>}
              </label>
              <div className="p-2 text-xs">
                <Link href={`/admin/du-an/${img.project_id}`} className="line-clamp-1 text-ink hover:underline">
                  {img.project}
                </Link>
                <p className="line-clamp-1 text-ink-muted">{img.alt || "—"}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {list.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + 60)} className="mx-auto rounded-md border border-line bg-white px-4 py-2 text-sm">
          Xem thêm ({list.length - limit})
        </button>
      )}
    </div>
  );
}
