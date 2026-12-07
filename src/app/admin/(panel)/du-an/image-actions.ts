"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { IMAGE_WIDTHS } from "@/lib/image-loader";
import { createClient } from "@/lib/supabase/server";
import type { ImageHotspot, ProjectImage } from "@/types/database";

const KINDS = ["gallery", "before", "after", "floorplan"] as const;

async function touch(projectId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("slug").eq("id", projectId).maybeSingle();
  revalidateTag(CACHE_TAGS.projects);
  revalidatePath("/", "layout");
  if (data?.slug) revalidatePath(`/du-an/${data.slug}`);
}

const imageRecordSchema = z.object({
  id: z.uuid(),
  projectId: z.uuid(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurhash: z.string().max(100).nullable(),
  originalPath: z.string().max(300).nullable(),
  originalName: z.string().max(255).nullable(),
});

/** Ghi bản ghi ảnh sau khi trình duyệt đã tải 3 bản WebP (+ ảnh gốc) lên Storage. */
export async function createImageRecordAction(input: z.input<typeof imageRecordSchema>): Promise<ActionResult<ProjectImage>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const v = imageRecordSchema.parse(input);
    const supabase = await createClient();
    const { data: last } = await supabase
      .from("project_images")
      .select("sort_order")
      .eq("project_id", v.projectId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data, error } = await supabase
      .from("project_images")
      .insert({
        id: v.id,
        project_id: v.projectId,
        storage_path: `projects/${v.projectId}/${v.id}`,
        width: v.width,
        height: v.height,
        blurhash: v.blurhash,
        original_path: v.originalPath,
        original_name: v.originalName,
        sort_order: (last?.sort_order ?? 0) + 1,
      })
      .select("*")
      .single();
    if (error) throw error;

    // Dự án chưa có ảnh bìa: lấy ảnh đầu tiên
    await supabase.from("projects").update({ cover_image_id: data.id }).eq("id", v.projectId).is("cover_image_id", null);

    await logActivity(session.userId, "upload", "image", data.id);
    await touch(v.projectId);
    return { ok: true, data };
  });
}

const updateSchema = z.object({
  alt: z.string().trim().max(200).nullable(),
  caption: z.string().trim().max(300).nullable(),
  kind: z.enum(KINDS),
});

export async function updateImageAction(id: string, input: z.input<typeof updateSchema>): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const v = updateSchema.parse(input);
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("project_images")
      .update({ alt: v.alt || null, caption: v.caption || null, kind: v.kind })
      .eq("id", z.uuid().parse(id))
      .select("project_id")
      .single();
    if (error) throw error;
    await logActivity(session.userId, "update", "image", id);
    await touch(data.project_id);
    return { ok: true, message: "Đã lưu ảnh." };
  });
}

export async function reorderImagesAction(projectId: string, orderedIds: string[]): Promise<ActionResult> {
  return runAction(async () => {
    await requireRole("editor");
    const ids = z.array(z.uuid()).max(500).parse(orderedIds);
    const supabase = await createClient();
    await Promise.all(
      ids.map((id, i) =>
        supabase.from("project_images").update({ sort_order: i + 1 }).eq("id", id).eq("project_id", projectId),
      ),
    );
    await touch(z.uuid().parse(projectId));
    return { ok: true };
  });
}

export async function setCoverAction(projectId: string, imageId: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const supabase = await createClient();
    const { error } = await supabase
      .from("projects")
      .update({ cover_image_id: z.uuid().parse(imageId) })
      .eq("id", z.uuid().parse(projectId));
    if (error) throw error;
    await logActivity(session.userId, "update", "project", projectId);
    await touch(projectId);
    return { ok: true, message: "Đã chọn ảnh bìa." };
  });
}

/** Xoá ảnh: xoá bản ghi, rồi xoá file nếu không còn bản ghi nào dùng chung. */
export async function deleteImagesAction(ids: string[]): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const list = z.array(z.uuid()).min(1).max(500).parse(ids);
    const supabase = await createClient();
    const { data: imgs, error: e1 } = await supabase
      .from("project_images")
      .select("id, project_id, storage_path, original_path")
      .in("id", list);
    if (e1) throw e1;
    const { error } = await supabase.from("project_images").delete().in("id", list);
    if (error) throw error;

    const toRemove: string[] = [];
    for (const sp of [...new Set((imgs ?? []).map((i) => i.storage_path))]) {
      if (/^https?:/.test(sp)) continue;
      const { count } = await supabase.from("project_images").select("id", { count: "exact", head: true }).eq("storage_path", sp);
      if (!count) toRemove.push(...IMAGE_WIDTHS.map((w) => `${sp}-${w}.webp`));
    }
    if (toRemove.length) {
      const { error: se } = await supabase.storage.from("project-images").remove(toRemove);
      if (se) console.error("[image] Không xoá được file Storage", se);
    }
    const originals = (imgs ?? []).map((i) => i.original_path).filter((x): x is string => !!x);
    if (originals.length) await supabase.storage.from("project-originals").remove(originals);

    for (const img of imgs ?? []) await logActivity(session.userId, "delete", "image", img.id);
    for (const pid of new Set((imgs ?? []).map((i) => i.project_id))) await touch(pid);
    revalidatePath("/admin/thu-vien-anh");
    return { ok: true, message: list.length > 1 ? `Đã xoá ${list.length} ảnh.` : "Đã xoá ảnh." };
  });
}

/** Xoá file mồ côi trong Storage (không còn bản ghi ảnh nào dùng). */
export async function deleteOrphanFilesAction(names: string[]): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const list = z.array(z.string().startsWith("projects/")).min(1).max(1000).parse(names);
    const supabase = await createClient();
    // Chỉ xoá đúng những file hệ thống xác nhận là mồ côi
    const { data: orphans, error: oe } = await supabase.rpc("orphan_storage_objects");
    if (oe) throw oe;
    const allowed = new Set((orphans ?? []).map((o) => o.name));
    const safe = list.filter((n) => allowed.has(n));
    if (!safe.length) return { ok: false, message: "Không có file nào để xoá." };
    const { error } = await supabase.storage.from("project-images").remove(safe);
    if (error) throw error;
    await logActivity(session.userId, "delete", "image", `${safe.length} file mồ côi`);
    revalidatePath("/admin/thu-vien-anh");
    return { ok: true, message: `Đã xoá ${safe.length} file.` };
  });
}

// ---------------- Hotspot ----------------

const hotspotSchema = z.object({
  id: z.uuid().optional(),
  image_id: z.uuid(),
  x_percent: z.number().min(0).max(100),
  y_percent: z.number().min(0).max(100),
  label: z.string().trim().min(1, { error: "Nhập nhãn" }).max(120),
  description: z.string().trim().max(500).nullable().optional(),
  product_url: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine((v) => !v || /^https?:\/\//.test(v), { error: "Link phải bắt đầu bằng http(s)://" }),
});

export async function saveHotspotAction(input: z.input<typeof hotspotSchema>): Promise<ActionResult<ImageHotspot>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = hotspotSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    const { id, ...v } = parsed.data;
    const row = {
      ...v,
      x_percent: Math.round(v.x_percent * 100) / 100,
      y_percent: Math.round(v.y_percent * 100) / 100,
      description: v.description || null,
      product_url: v.product_url || null,
    };
    const supabase = await createClient();
    const q = id
      ? supabase.from("image_hotspots").update(row).eq("id", id).select("*").single()
      : supabase.from("image_hotspots").insert(row).select("*").single();
    const { data, error } = await q;
    if (error) throw error;
    await logActivity(session.userId, id ? "update" : "create", "image", v.image_id);
    const { data: img } = await supabase.from("project_images").select("project_id").eq("id", v.image_id).single();
    if (img) await touch(img.project_id);
    return { ok: true, data };
  });
}

export async function deleteHotspotAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireRole("editor");
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("image_hotspots")
      .delete()
      .eq("id", z.uuid().parse(id))
      .select("image_id, project_images(project_id)")
      .single();
    if (error) throw error;
    const pid = (data as unknown as { project_images: { project_id: string } | null }).project_images?.project_id;
    if (pid) await touch(pid);
    return { ok: true };
  });
}
