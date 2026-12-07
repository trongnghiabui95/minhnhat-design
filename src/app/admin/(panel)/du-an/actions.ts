"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";
import { projectSchema, PROJECT_STATUSES, type ProjectInput } from "@/lib/validation/project";
import type { Json } from "@/types/database";

/** Làm mới cache trang khách sau khi sửa dự án. */
function revalidateProject(slug?: string | null) {
  revalidateTag(CACHE_TAGS.projects);
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/du-an/${slug}`);
  revalidatePath("/admin", "layout");
}

function fieldErrorsOf(error: z.ZodError) {
  const fe: Record<string, string> = {};
  for (const i of error.issues) fe[String(i.path[0])] ??= i.message;
  return fe;
}

/**
 * Tạo hoặc cập nhật dự án. autosave = true: lưu ngầm 30 giây/lần, không ghi nhật ký.
 * Trả về id để form chuyển sang chế độ sửa.
 */
export async function saveProjectAction(
  id: string | null,
  input: ProjectInput,
  opts: { autosave?: boolean } = {},
): Promise<ActionResult<{ id: string; slug: string; updated_at: string }>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: "Vui lòng kiểm tra lại các ô báo lỗi.", fieldErrors: fieldErrorsOf(parsed.error) };
    }
    const { category_ids, ...v } = parsed.data;
    const supabase = await createClient();

    // Đường dẫn không được trùng dự án khác
    const { data: dup } = await supabase.from("projects").select("id").eq("slug", v.slug).neq("id", id ?? "").maybeSingle();
    if (dup) return { ok: false, message: "Đường dẫn đã được dùng.", fieldErrors: { slug: "Đường dẫn đã được dùng cho dự án khác" } };

    const row = {
      ...v,
      content_json: (v.content_json ?? null) as Json,
      // Ô datetime-local không có múi giờ: hiểu là giờ Việt Nam
      published_at: v.published_at
        ? new Date(/[zZ]|[+-]\d\d:\d\d$/.test(v.published_at) ? v.published_at : `${v.published_at}:00+07:00`).toISOString()
        : null,
    };

    let projectId = id;
    let oldSlug: string | null = null;
    let wasPublished = false;
    if (id) {
      const { data: before } = await supabase.from("projects").select("slug, status").eq("id", id).maybeSingle();
      if (!before) return { ok: false, message: "Không tìm thấy dự án." };
      oldSlug = before.slug;
      wasPublished = before.status === "published";
      const { error } = await supabase.from("projects").update(row).eq("id", id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from("projects")
        .insert({ ...row, created_by: session.userId })
        .select("id")
        .single();
      if (error) throw error;
      projectId = data.id;
    }

    // Danh mục: thay toàn bộ
    await supabase.from("project_categories").delete().eq("project_id", projectId!);
    if (category_ids.length) {
      const { error } = await supabase
        .from("project_categories")
        .insert(category_ids.map((category_id) => ({ project_id: projectId!, category_id })));
      if (error) throw error;
    }

    const { data: saved } = await supabase.from("projects").select("slug, updated_at").eq("id", projectId!).single();

    if (!opts.autosave) {
      const action = !id
        ? "create"
        : v.status === "published" && !wasPublished
          ? "publish"
          : v.status === "archived"
            ? "archive"
            : "update";
      await logActivity(session.userId, action, "project", projectId);
    }
    revalidateProject(v.slug);
    if (oldSlug && oldSlug !== v.slug) revalidatePath(`/du-an/${oldSlug}`);

    return {
      ok: true,
      message: opts.autosave ? undefined : "Đã lưu dự án.",
      data: { id: projectId!, slug: saved?.slug ?? v.slug, updated_at: saved?.updated_at ?? new Date().toISOString() },
    };
  });
}

/** Đăng / ẩn (nháp) / lưu trữ hàng loạt. */
export async function bulkSetProjectStatusAction(ids: string[], status: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = z.object({ ids: z.array(z.uuid()).min(1).max(500), status: z.enum(PROJECT_STATUSES) }).safeParse({ ids, status });
    if (!parsed.success) return { ok: false, message: "Dữ liệu không hợp lệ." };
    const supabase = await createClient();
    const { error } = await supabase.from("projects").update({ status: parsed.data.status }).in("id", parsed.data.ids);
    if (error) throw error;
    const action = status === "published" ? "publish" : status === "archived" ? "archive" : "unpublish";
    for (const pid of parsed.data.ids) await logActivity(session.userId, action, "project", pid);
    revalidateProject();
    return { ok: true, message: `Đã cập nhật ${parsed.data.ids.length} dự án.` };
  });
}

/** Bật / tắt "Nổi bật". */
export async function setFeaturedAction(id: string, featured: boolean): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const supabase = await createClient();
    const { error } = await supabase.from("projects").update({ is_featured: featured }).eq("id", z.uuid().parse(id));
    if (error) throw error;
    await logActivity(session.userId, "update", "project", id);
    revalidateProject();
    return { ok: true };
  });
}

/** Nhân bản dự án (kèm danh mục và bản ghi ảnh dùng chung file), dự án mới ở trạng thái nháp. */
export async function duplicateProjectAction(id: string): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const supabase = await createClient();
    const { data: src, error } = await supabase.from("projects").select("*").eq("id", z.uuid().parse(id)).single();
    if (error) throw error;

    const base = slugify(`${src.slug}-ban-sao`);
    let slug = base;
    for (let n = 2; ; n++) {
      const { data: exists } = await supabase.from("projects").select("id").eq("slug", slug).maybeSingle();
      if (!exists) break;
      slug = `${base}-${n}`;
    }

    const {
      id: _id,
      created_at: _c,
      updated_at: _u,
      view_count: _v,
      like_count: _l,
      save_count: _s,
      cover_image_id,
      ...rest
    } = src;
    void _id; void _c; void _u; void _v; void _l; void _s;
    const { data: copy, error: e2 } = await supabase
      .from("projects")
      .insert({
        ...rest,
        title: `${src.title} (bản sao)`,
        slug,
        status: "draft",
        is_featured: false,
        published_at: null,
        created_by: session.userId,
      })
      .select("id")
      .single();
    if (e2) throw e2;

    const { data: cats } = await supabase.from("project_categories").select("category_id").eq("project_id", id);
    if (cats?.length) {
      await supabase.from("project_categories").insert(cats.map((c) => ({ project_id: copy.id, category_id: c.category_id })));
    }
    // Ảnh: tạo bản ghi mới trỏ cùng file (không nhân đôi dung lượng Storage)
    const { data: imgs } = await supabase.from("project_images").select("*").eq("project_id", id).order("sort_order");
    let newCover: string | null = null;
    for (const img of imgs ?? []) {
      const { data: ni } = await supabase
        .from("project_images")
        .insert({
          project_id: copy.id,
          storage_path: img.storage_path,
          alt: img.alt,
          caption: img.caption,
          width: img.width,
          height: img.height,
          blurhash: img.blurhash,
          sort_order: img.sort_order,
          kind: img.kind,
        })
        .select("id")
        .single();
      if (ni && img.id === cover_image_id) newCover = ni.id;
    }
    if (newCover) await supabase.from("projects").update({ cover_image_id: newCover }).eq("id", copy.id);

    await logActivity(session.userId, "duplicate", "project", copy.id);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Đã nhân bản dự án.", data: { id: copy.id } };
  });
}

/** Xoá hẳn (chỉ admin) – phải gõ đúng tên dự án để xác nhận. Xoá cả file ảnh không còn dùng. */
export async function deleteProjectAction(id: string, confirmTitle: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const supabase = await createClient();
    const { data: p } = await supabase.from("projects").select("title, slug").eq("id", z.uuid().parse(id)).maybeSingle();
    if (!p) return { ok: false, message: "Không tìm thấy dự án." };
    if (confirmTitle.trim() !== p.title.trim()) return { ok: false, message: "Tên dự án gõ lại không khớp." };

    const { data: imgs } = await supabase.from("project_images").select("storage_path, original_path").eq("project_id", id);
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;

    // Xoá file ảnh không còn bản ghi nào dùng (ảnh có thể dùng chung với bản nhân bản)
    const paths = [...new Set((imgs ?? []).map((i) => i.storage_path))].filter((sp) => !/^https?:/.test(sp));
    const toRemove: string[] = [];
    for (const sp of paths) {
      const { count } = await supabase.from("project_images").select("id", { count: "exact", head: true }).eq("storage_path", sp);
      if (!count) toRemove.push(...[480, 1280, 2560].map((w) => `${sp}-${w}.webp`));
    }
    if (toRemove.length) await supabase.storage.from("project-images").remove(toRemove);
    const originals = (imgs ?? []).map((i) => i.original_path).filter((x): x is string => !!x);
    if (originals.length) await supabase.storage.from("project-originals").remove(originals);

    await logActivity(session.userId, "delete", "project", id);
    revalidateProject(p.slug);
    return { ok: true, message: "Đã xoá dự án." };
  });
}
