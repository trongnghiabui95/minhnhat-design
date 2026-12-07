"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { JSONContent } from "@tiptap/react";
import { ArrowLeft, Copy, ExternalLink, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FormField, inputClass } from "@/components/admin/form-field";
import dynamic from "next/dynamic";

// Trình soạn thảo và bộ xử lý ảnh khá nặng: chỉ tải khi mở tab tương ứng
const editorFallback = () => <div className="h-72 animate-pulse rounded-md border border-input bg-white" />;
const RichTextEditor = dynamic(() => import("@/components/admin/rich-text-editor").then((m) => m.RichTextEditor), {
  ssr: false,
  loading: editorFallback,
});
const ImageManager = dynamic(() => import("@/components/admin/images/image-manager").then((m) => m.ImageManager), {
  ssr: false,
  loading: editorFallback,
});
import type { AdminProjectDetail, ImageWithHotspots } from "@/lib/data/admin-projects";
import { slugify } from "@/lib/slug";
import { projectSchema, type ProjectInput, type ProjectValues } from "@/lib/validation/project";
import type { Category, Project } from "@/types/database";
import { cn } from "@/lib/utils";
import { deleteProjectAction, duplicateProjectAction, saveProjectAction } from "./actions";

const AUTOSAVE_MS = 30_000;

/** ISO → giá trị cho <input type="datetime-local"> theo giờ Việt Nam (giống nhau ở server và trình duyệt). */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Giá trị datetime-local (giờ Việt Nam) → Date. */
function fromLocalInput(v: string): Date {
  return new Date(/[zZ]|[+-]\d\d:\d\d$/.test(v) ? v : `${v}:00+07:00`);
}

function defaults(p?: Project, categoryIds: string[] = []): ProjectInput {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    summary: p?.summary ?? "",
    location: p?.location ?? "",
    area_m2: p?.area_m2 ?? null,
    year: p?.year ?? new Date().getFullYear(),
    budget_range: p?.budget_range ?? "",
    budget_million: p?.budget_million ?? null,
    building_type: p?.building_type ?? "",
    architect: p?.architect ?? "",
    category_ids: categoryIds,
    client_brief: p?.client_brief ?? "",
    solution: p?.solution ?? "",
    content_json: p?.content_json ?? null,
    materials: p?.materials ?? [],
    color_palette: p?.color_palette ?? [],
    video_url: p?.video_url ?? "",
    tour360_url: p?.tour360_url ?? "",
    seo_title: p?.seo_title ?? "",
    seo_description: p?.seo_description ?? "",
    status: p?.status ?? "draft",
    is_featured: p?.is_featured ?? false,
    published_at: toLocalInput(p?.published_at ?? null),
  };
}

const textareaClass = cn(inputClass, "h-auto min-h-28 py-2 leading-relaxed");
const card = "rounded-lg border border-line bg-white p-5";

function TagInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [text, setText] = useState("");
  const add = () => {
    const parts = text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setText("");
  };
  return (
    <div>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className={inputClass}
          aria-label="Thêm vật liệu"
        />
        <button type="button" onClick={add} className="inline-flex h-10 items-center gap-1 rounded-md border border-input px-3 text-sm">
          <Plus className="size-4" /> Thêm
        </button>
      </div>
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((t) => (
            <li key={t} className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3 text-sm">
              {t}
              <button
                type="button"
                aria-label={`Bỏ ${t}`}
                onClick={() => onChange(value.filter((x) => x !== t))}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-white"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ColorInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [color, setColor] = useState("#8a6a4c");
  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          aria-label="Chọn màu"
          className="h-10 w-14 cursor-pointer rounded border border-input bg-white p-1"
        />
        <input
          value={color}
          onChange={(e) => setColor(e.target.value)}
          aria-label="Mã màu"
          className={cn(inputClass, "w-32 font-mono uppercase")}
        />
        <button
          type="button"
          onClick={() => /^#[0-9a-f]{6}$/i.test(color) && !value.includes(color.toUpperCase()) && onChange([...value, color.toUpperCase()])}
          className="inline-flex h-10 items-center gap-1 rounded-md border border-input px-3 text-sm"
        >
          <Plus className="size-4" /> Thêm màu
        </button>
      </div>
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {value.map((c) => (
            <li key={c} className="flex items-center gap-2 rounded-md border border-line py-1 pr-1 pl-1 text-sm">
              <span className="size-7 rounded border border-line" style={{ backgroundColor: c }} aria-hidden />
              <span className="font-mono text-xs">{c}</span>
              <button
                type="button"
                aria-label={`Bỏ màu ${c}`}
                onClick={() => onChange(value.filter((x) => x !== c))}
                className="inline-flex size-6 items-center justify-center rounded hover:bg-secondary"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Counter({ value, min, max }: { value: string; min: number; max: number }) {
  const n = value.length;
  return (
    <span className={cn("text-xs tabular-nums", n === 0 ? "text-ink-muted" : n >= min && n <= max ? "text-green-700" : "text-amber-700")}>
      {n} ký tự (nên {min}–{max})
    </span>
  );
}

export function ProjectForm({
  detail,
  categories,
  isAdmin,
  siteUrl,
}: {
  detail: AdminProjectDetail | null;
  categories: Category[];
  isAdmin: boolean;
  siteUrl: string;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = useState<string | null>(detail?.project.id ?? null);
  const [savedAt, setSavedAt] = useState<string | null>(detail?.project.updated_at ?? null);
  const [slugTouched, setSlugTouched] = useState(Boolean(detail));
  const [images, setImages] = useState<ImageWithHotspots[]>(detail?.images ?? []);
  const [saving, startSaving] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [tab, setTab] = useState("thong-tin");

  const form = useForm<ProjectInput, unknown, ProjectValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaults(detail?.project, detail?.categoryIds),
    mode: "onBlur",
  });
  const { register, control, handleSubmit, setValue, reset, getValues, setError, formState } = form;
  const { errors, isDirty } = formState;
  const title = useWatch({ control, name: "title" });
  const slug = useWatch({ control, name: "slug" });
  const status = useWatch({ control, name: "status" });
  const seoTitle = useWatch({ control, name: "seo_title" }) ?? "";
  const seoDesc = useWatch({ control, name: "seo_description" }) ?? "";
  const summary = useWatch({ control, name: "summary" }) ?? "";

  // Tự sinh đường dẫn từ tên cho tới khi người dùng sửa tay
  useEffect(() => {
    if (!slugTouched) setValue("slug", slugify(title ?? ""), { shouldDirty: true });
  }, [title, slugTouched, setValue]);

  const doSave = useCallback(
    async (values: ProjectValues, autosave: boolean) => {
      const r = await saveProjectAction(projectId, values as unknown as ProjectInput, { autosave });
      if (!r.ok) {
        for (const [k, msg] of Object.entries(r.fieldErrors ?? {})) setError(k as keyof ProjectInput, { message: msg });
        if (!autosave) toast.error(r.message);
        return false;
      }
      setSavedAt(r.data!.updated_at);
      reset(getValues(), { keepValues: true });
      if (!projectId) {
        setProjectId(r.data!.id);
        // Đổi URL sang trang sửa mà không tải lại form
        window.history.replaceState(null, "", `/admin/du-an/${r.data!.id}`);
      }
      if (!autosave) toast.success(r.message ?? "Đã lưu.");
      return true;
    },
    [projectId, reset, getValues, setError],
  );

  const onSubmit = handleSubmit(
    (values) => startSaving(() => doSave(values, false).then(() => undefined)),
    () => toast.error("Vui lòng kiểm tra lại các ô báo lỗi (có thể ở tab khác)."),
  );

  // Tự lưu nháp mỗi 30 giây khi có thay đổi
  const dirtyRef = useRef(isDirty);
  dirtyRef.current = isDirty;
  useEffect(() => {
    const t = setInterval(() => {
      if (!dirtyRef.current) return;
      const parsed = projectSchema.safeParse(getValues());
      if (!parsed.success) return; // chưa đủ thông tin tối thiểu (tên, đường dẫn)
      doSave(parsed.data, true);
    }, AUTOSAVE_MS);
    return () => clearInterval(t);
  }, [doSave, getValues]);

  // Cảnh báo khi rời trang chưa lưu
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  const grouped = useMemo(() => {
    const g: Record<string, Category[]> = { style: [], space: [], building: [] };
    for (const c of categories) g[c.type]?.push(c);
    return g;
  }, [categories]);

  const editorImages = useMemo(() => images.map((i) => ({ storagePath: i.storage_path, alt: i.alt })), [images]);
  const scheduled =
    status === "published" && !!getValues("published_at") && fromLocalInput(getValues("published_at") as string) > new Date();

  return (
    <form onSubmit={onSubmit} noValidate>
      {/* Thanh trên cùng */}
      <div className="sticky top-14 z-20 -mx-4 mb-5 flex flex-wrap items-center gap-3 border-b border-line bg-[#f3f1ed]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <Link href="/admin/du-an" aria-label="Về danh sách dự án" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-secondary">
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0 flex-1 basis-[calc(100%-3.5rem)] md:basis-auto">
          <h1 className="truncate font-heading text-lg text-ink">{title || (projectId ? "Dự án" : "Dự án mới")}</h1>
          <p className="text-xs text-ink-muted" aria-live="polite">
            {saving
              ? "Đang lưu…"
              : isDirty
                ? "Có thay đổi chưa lưu"
                : savedAt
                  ? `Đã lưu lúc ${new Date(savedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" })}`
                  : "Chưa lưu"}
          </p>
        </div>
        <select {...register("status")} aria-label="Trạng thái" className={cn(inputClass, "w-36")}>
          <option value="draft">Nháp</option>
          <option value="published">Đã đăng</option>
          <option value="archived">Lưu trữ</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <Controller
            control={control}
            name="is_featured"
            render={({ field }) => <Switch checked={!!field.value} onCheckedChange={field.onChange} aria-label="Nổi bật" />}
          />
          Nổi bật
        </label>
        {projectId && (
          <a
            href={`/api/xem-truoc?slug=${encodeURIComponent(slug ?? "")}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-input bg-white px-3 text-sm hover:border-charcoal"
          >
            <ExternalLink className="size-4" /> Xem trước
          </a>
        )}
        <button type="submit" disabled={saving} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream hover:bg-charcoal-700 disabled:opacity-60">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Lưu
        </button>
      </div>

      {status === "published" && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 text-sm">
          <label htmlFor="published_at">Ngày giờ đăng (giờ Việt Nam)</label>
          <input id="published_at" type="datetime-local" {...register("published_at")} className={cn(inputClass, "w-56")} />
          <span className="text-ink-muted">
            {scheduled ? "Hẹn giờ: dự án tự hiện ra lúc này." : "Để trống = đăng ngay khi lưu."}
          </span>
          {errors.published_at && <span className="text-destructive">{errors.published_at.message}</span>}
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5 flex h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
          {[
            ["thong-tin", "Thông tin"],
            ["noi-dung", "Nội dung"],
            ["hinh-anh", `Hình ảnh${images.length ? ` (${images.length})` : ""}`],
            ["vat-lieu", "Vật liệu & màu"],
            ["media", "Media"],
            ["seo", "SEO"],
          ].map(([v, l]) => (
            <TabsTrigger
              key={v}
              value={v}
              className="flex-none rounded-md border border-line bg-white px-3 py-1.5 data-[state=active]:border-charcoal data-[state=active]:bg-charcoal data-[state=active]:text-cream"
            >
              {l}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="thong-tin" className={cn(card, "grid gap-5 md:grid-cols-2")}>
          <FormField id="title" label="Tên dự án" error={errors.title?.message} className="md:col-span-2">
            <input id="title" {...register("title")} aria-invalid={!!errors.title} className={inputClass} />
          </FormField>
          <FormField id="slug" label="Đường dẫn" error={errors.slug?.message} hint={`${siteUrl}/du-an/${slug || "…"}`} className="md:col-span-2">
            <input
              id="slug"
              {...register("slug", { onChange: () => setSlugTouched(true) })}
              aria-invalid={!!errors.slug}
              className={cn(inputClass, "font-mono")}
            />
          </FormField>
          <FormField id="summary" label="Tóm tắt" error={errors.summary?.message} hint={`${summary.length}/500 ký tự`} className="md:col-span-2">
            <textarea id="summary" rows={3} {...register("summary")} className={textareaClass} />
          </FormField>
          <FormField id="location" label="Địa điểm" error={errors.location?.message}>
            <input id="location" {...register("location")} placeholder="TP. Thủ Đức, TP. Hồ Chí Minh" className={inputClass} />
          </FormField>
          <FormField id="area_m2" label="Diện tích (m²)" error={errors.area_m2?.message}>
            <input id="area_m2" type="number" inputMode="decimal" step="0.1" {...register("area_m2")} className={inputClass} />
          </FormField>
          <FormField id="year" label="Năm" error={errors.year?.message}>
            <input id="year" type="number" inputMode="numeric" {...register("year")} className={inputClass} />
          </FormField>
          <FormField id="budget_range" label="Ngân sách tham khảo" error={errors.budget_range?.message}>
            <input id="budget_range" {...register("budget_range")} placeholder="350 – 500 triệu" className={inputClass} />
          </FormField>
          <FormField
            id="budget_million"
            label="Ngân sách tối đa (triệu đồng)"
            error={errors.budget_million?.message}
            hint="Dùng cho bộ lọc ngân sách trên web. Vd. 500 = 500 triệu, 1800 = 1,8 tỷ."
          >
            <input id="budget_million" type="number" inputMode="numeric" {...register("budget_million")} className={inputClass} />
          </FormField>
          <FormField id="building_type" label="Loại công trình" error={errors.building_type?.message}>
            <input
              id="building_type"
              list="building-types"
              {...register("building_type")}
              placeholder="Căn hộ chung cư / Nhà phố / Biệt thự…"
              className={inputClass}
            />
            <datalist id="building-types">
              {["Căn hộ chung cư", "Nhà phố", "Biệt thự", "Văn phòng", "Nhà hàng – quán cà phê", ...grouped.building.map((c) => c.name)].map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </FormField>
          <FormField id="architect" label="Kiến trúc sư phụ trách" error={errors.architect?.message}>
            <input id="architect" {...register("architect")} className={inputClass} />
          </FormField>
          <fieldset className="md:col-span-2">
            <legend className="text-sm font-medium text-ink">Danh mục</legend>
            <Controller
              control={control}
              name="category_ids"
              render={({ field }) => (
                <div className="mt-2 grid gap-4 sm:grid-cols-3">
                  {(
                    [
                      ["style", "Phong cách"],
                      ["space", "Không gian"],
                      ["building", "Công trình"],
                    ] as const
                  ).map(([type, label]) => (
                    <div key={type}>
                      <p className="mb-1.5 text-xs text-ink-muted">{label}</p>
                      {grouped[type].length === 0 && <p className="text-xs text-ink-muted">—</p>}
                      {grouped[type].map((c) => {
                        const checked = (field.value ?? []).includes(c.id);
                        return (
                          <label key={c.id} className="flex items-center gap-2 py-1 text-sm">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.checked
                                    ? [...(field.value ?? []), c.id]
                                    : (field.value ?? []).filter((x: string) => x !== c.id),
                                )
                              }
                              className="size-4 accent-charcoal"
                            />
                            {c.name}
                          </label>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            />
          </fieldset>
        </TabsContent>

        <TabsContent value="noi-dung" className={cn(card, "grid gap-5")}>
          <FormField id="client_brief" label="Mong muốn của chủ nhà" error={errors.client_brief?.message}>
            <textarea id="client_brief" rows={4} {...register("client_brief")} className={textareaClass} />
          </FormField>
          <FormField id="solution" label="Giải pháp" error={errors.solution?.message}>
            <textarea id="solution" rows={4} {...register("solution")} className={textareaClass} />
          </FormField>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-ink">Bài viết</span>
            <Controller
              control={control}
              name="content_json"
              render={({ field }) => (
                <RichTextEditor
                  value={field.value as JSONContent | null}
                  onChange={(json) => field.onChange(json)}
                  images={editorImages}
                />
              )}
            />
            {editorImages.length === 0 && <p className="text-xs text-ink-muted">Tải ảnh ở tab Hình ảnh để chèn vào bài viết.</p>}
          </div>
        </TabsContent>

        <TabsContent value="hinh-anh">
          {projectId ? (
            <ImageManager
              projectId={projectId}
              initialImages={images}
              initialCoverId={detail?.project.cover_image_id ?? null}
              onImagesChange={setImages}
            />
          ) : (
            <div className={cn(card, "text-center")}>
              <p className="text-sm text-ink">Lưu dự án (nháp) trước để tải ảnh lên.</p>
              <button type="submit" className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream">
                <Save className="size-4" /> Lưu nháp
              </button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="vat-lieu" className={cn(card, "grid gap-6")}>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-ink">Vật liệu</span>
            <Controller
              control={control}
              name="materials"
              render={({ field }) => (
                <TagInput value={field.value ?? []} onChange={field.onChange} placeholder="Gỗ sồi, đá marble… (Enter để thêm)" />
              )}
            />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-ink">Bảng màu</span>
            <Controller control={control} name="color_palette" render={({ field }) => <ColorInput value={field.value ?? []} onChange={field.onChange} />} />
            {errors.color_palette && <p className="text-xs text-destructive">Mã màu phải dạng #RRGGBB</p>}
          </div>
        </TabsContent>

        <TabsContent value="media" className={cn(card, "grid gap-5")}>
          <FormField id="video_url" label="Link video (YouTube)" error={errors.video_url?.message}>
            <input id="video_url" {...register("video_url")} placeholder="https://www.youtube.com/watch?v=…" className={inputClass} />
          </FormField>
          <FormField id="tour360_url" label="Link tour 360° (Kuula, Matterport…)" error={errors.tour360_url?.message}>
            <input id="tour360_url" {...register("tour360_url")} placeholder="https://kuula.co/share/…" className={inputClass} />
          </FormField>
        </TabsContent>

        <TabsContent value="seo" className={cn(card, "grid gap-5")}>
          <FormField id="seo_title" label="Tiêu đề SEO" error={errors.seo_title?.message}>
            <input id="seo_title" {...register("seo_title")} placeholder={title} className={inputClass} />
            <Counter value={seoTitle} min={50} max={60} />
          </FormField>
          <FormField id="seo_description" label="Mô tả SEO" error={errors.seo_description?.message}>
            <textarea id="seo_description" rows={3} {...register("seo_description")} placeholder={summary} className={textareaClass} />
            <Counter value={seoDesc} min={150} max={160} />
          </FormField>
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Xem trước trên Google</p>
            <div className="max-w-xl rounded-md border border-line p-4 font-sans">
              <p className="truncate text-xs text-[#202124]">
                {siteUrl.replace(/^https?:\/\//, "")} › du-an › {slug}
              </p>
              <p className="mt-1 truncate text-lg text-[#1a0dab]">{(seoTitle || title || "Tiêu đề dự án") + " | MINHAT Design"}</p>
              <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{seoDesc || summary || "Mô tả ngắn hiển thị trên Google…"}</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Vùng nguy hiểm */}
      {projectId && (
        <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
          <button
            type="button"
            onClick={async () => {
              const r = await duplicateProjectAction(projectId);
              if (r.ok && r.data) {
                toast.success(r.message);
                router.push(`/admin/du-an/${r.data.id}`);
              } else if (!r.ok) toast.error(r.message);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-input bg-white px-3 text-sm"
          >
            <Copy className="size-4" /> Nhân bản
          </button>
          {status !== "archived" && (
            <button
              type="button"
              onClick={() => {
                setValue("status", "archived", { shouldDirty: true });
                onSubmit();
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-input bg-white px-3 text-sm"
            >
              Lưu trữ (ẩn khỏi web)
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-md border border-destructive/40 bg-white px-3 text-sm text-destructive hover:bg-destructive/5"
            >
              <Trash2 className="size-4" /> Xoá hẳn
            </button>
          )}
        </div>
      )}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá hẳn dự án?</AlertDialogTitle>
            <AlertDialogDescription>
              Dự án, ảnh và bình luận sẽ bị xoá vĩnh viễn khỏi website. Gõ lại tên dự án để xác nhận:
              <strong className="mt-2 block text-ink">{detail?.project.title ?? title}</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <input value={confirmTitle} onChange={(e) => setConfirmTitle(e.target.value)} className={inputClass} aria-label="Gõ lại tên dự án" />
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              disabled={confirmTitle.trim() !== (detail?.project.title ?? title).trim()}
              onClick={async (e) => {
                e.preventDefault();
                const r = await deleteProjectAction(projectId!, confirmTitle);
                if (!r.ok) return toast.error(r.message);
                dirtyRef.current = false;
                toast.success(r.message);
                router.push("/admin/du-an");
                router.refresh();
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Xoá vĩnh viễn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
