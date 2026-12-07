"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { JSONContent } from "@tiptap/react";
import { ArrowLeft, ImageUp, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FormField, inputClass } from "@/components/admin/form-field";
import { slugify } from "@/lib/slug";
import { ACCEPT_ATTR, processAndUpload, validateImageFile } from "@/lib/upload/process-image";
import type { Post } from "@/types/database";
import { cn } from "@/lib/utils";
import { deletePostAction, savePostAction } from "./actions";

const RichTextEditor = dynamic(() => import("@/components/admin/rich-text-editor").then((m) => m.RichTextEditor), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-md border border-input bg-white" />,
});

export function PostForm({ post, isAdmin }: { post: Post | null; isAdmin: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(post?.id ?? null);
  const [v, setV] = useState({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content_json: (post?.content_json ?? null) as JSONContent | null,
    cover_path: post?.cover_path ?? "",
    cover_alt: post?.cover_alt ?? "",
    status: post?.status ?? "draft",
    seo_title: post?.seo_title ?? "",
    seo_description: post?.seo_description ?? "",
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      const r = await savePostAction(id, v);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        return void toast.error(r.message);
      }
      setErrors({});
      toast.success(r.message);
      if (!id && r.data) {
        setId(r.data.id);
        window.history.replaceState(null, "", `/admin/bai-viet/${r.data.id}`);
      }
    });

  return (
    <form
      className="grid max-w-4xl gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/admin/bai-viet" aria-label="Về danh sách bài viết" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-secondary">
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="flex-1 font-heading text-lg">{v.title || "Bài viết mới"}</h1>
        <select aria-label="Trạng thái" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value as Post["status"] })} className={cn(inputClass, "w-36")}>
          <option value="draft">Nháp</option>
          <option value="published">Đã đăng</option>
          <option value="archived">Lưu trữ</option>
        </select>
        <button type="submit" disabled={pending || uploading} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream disabled:opacity-60">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Lưu
        </button>
      </div>
      <div className="grid gap-5 rounded-lg border border-line bg-white p-5">
        <FormField id="p-title" label="Tiêu đề" error={errors.title}>
          <input id="p-title" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value, slug: slugTouched ? v.slug : slugify(e.target.value) })} className={inputClass} />
        </FormField>
        <FormField id="p-slug" label="Đường dẫn" error={errors.slug} hint={`/blog/${v.slug || "…"}`}>
          <input
            id="p-slug"
            value={v.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setV({ ...v, slug: e.target.value });
            }}
            className={cn(inputClass, "font-mono")}
          />
        </FormField>
        <FormField id="p-excerpt" label="Tóm tắt" error={errors.excerpt}>
          <textarea id="p-excerpt" rows={3} value={v.excerpt} onChange={(e) => setV({ ...v, excerpt: e.target.value })} className={cn(inputClass, "h-auto py-2")} />
        </FormField>
        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Ảnh bìa</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="relative h-20 w-32 overflow-hidden rounded bg-secondary">
              {v.cover_path && <Image src={v.cover_path} alt="" fill sizes="128px" className="object-cover" />}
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
                    const up = await processAndUpload(f, "posts");
                    setV((x) => ({ ...x, cover_path: up.storagePath }));
                  } catch (er) {
                    toast.error(er instanceof Error ? er.message : "Tải ảnh thất bại");
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            <input aria-label="Mô tả ảnh bìa" placeholder="Mô tả ảnh bìa (alt)" value={v.cover_alt} onChange={(e) => setV({ ...v, cover_alt: e.target.value })} className={cn(inputClass, "max-w-sm flex-1")} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Nội dung</span>
          <RichTextEditor value={v.content_json} onChange={(json) => setV((x) => ({ ...x, content_json: json }))} placeholder="Viết bài…" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="p-seo-title" label="Tiêu đề SEO" error={errors.seo_title} hint={`${v.seo_title.length} ký tự (nên 50–60)`}>
            <input id="p-seo-title" value={v.seo_title} onChange={(e) => setV({ ...v, seo_title: e.target.value })} className={inputClass} />
          </FormField>
          <FormField id="p-seo-desc" label="Mô tả SEO" error={errors.seo_description} hint={`${v.seo_description.length} ký tự (nên 150–160)`}>
            <input id="p-seo-desc" value={v.seo_description} onChange={(e) => setV({ ...v, seo_description: e.target.value })} className={inputClass} />
          </FormField>
        </div>
      </div>
      {id && isAdmin && (
        <button
          type="button"
          onClick={() => {
            if (!confirm("Xoá vĩnh viễn bài viết này?")) return;
            start(async () => {
              const r = await deletePostAction(id);
              if (!r.ok) return void toast.error(r.message);
              toast.success(r.message);
              router.push("/admin/bai-viet");
            });
          }}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-md border border-destructive/40 bg-white px-3 text-sm text-destructive"
        >
          <Trash2 className="size-4" /> Xoá bài
        </button>
      )}
    </form>
  );
}
