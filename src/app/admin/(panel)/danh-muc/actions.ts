"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { SLUG_PATTERN } from "@/lib/slug";
import { IMAGE_WIDTHS } from "@/lib/image-loader";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";

const schema = z.object({
  name: z.string().trim().min(1, { error: "Nhập tên" }).max(100),
  slug: z.string().trim().regex(SLUG_PATTERN, { error: "Chỉ chữ thường không dấu, số, gạch ngang" }).max(80),
  type: z.enum(["style", "space", "building"]),
  description: z
    .string()
    .trim()
    .max(3000)
    .transform((v) => v || null)
    .nullable(),
  image_url: z.string().trim().max(500).nullable(),
});

function revalidateCategories() {
  revalidateTag(CACHE_TAGS.categories);
  revalidateTag(CACHE_TAGS.projects);
  revalidatePath("/", "layout");
  revalidatePath("/admin/danh-muc");
}

export async function saveCategoryAction(id: string | null, input: z.input<typeof schema>): Promise<ActionResult<Category>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
      return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors: fe };
    }
    const supabase = await createClient();
    const { data: dup } = await supabase.from("categories").select("id").eq("slug", parsed.data.slug).neq("id", id ?? "").maybeSingle();
    if (dup) return { ok: false, message: "Đường dẫn đã dùng.", fieldErrors: { slug: "Đường dẫn đã dùng cho danh mục khác" } };

    let result: Category;
    if (id) {
      const { data, error } = await supabase.from("categories").update(parsed.data).eq("id", id).select("*").single();
      if (error) throw error;
      result = data;
    } else {
      const { data: last } = await supabase
        .from("categories")
        .select("sort_order")
        .eq("type", parsed.data.type)
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      const { data, error } = await supabase
        .from("categories")
        .insert({ ...parsed.data, sort_order: (last?.sort_order ?? 0) + 1 })
        .select("*")
        .single();
      if (error) throw error;
      result = data;
    }
    await logActivity(session.userId, id ? "update" : "create", "category", result.id);
    revalidateCategories();
    return { ok: true, message: "Đã lưu danh mục.", data: result };
  });
}

export async function reorderCategoriesAction(orderedIds: string[]): Promise<ActionResult> {
  return runAction(async () => {
    await requireRole("editor");
    const ids = z.array(z.uuid()).max(500).parse(orderedIds);
    const supabase = await createClient();
    await Promise.all(ids.map((id, i) => supabase.from("categories").update({ sort_order: i + 1 }).eq("id", id)));
    revalidateCategories();
    return { ok: true };
  });
}

/** Xoá danh mục (chỉ admin). Dự án đang gắn danh mục này chỉ mất liên kết, không bị xoá. */
export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const supabase = await createClient();
    const { data: cat } = await supabase.from("categories").select("image_url").eq("id", z.uuid().parse(id)).maybeSingle();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw error;
    if (cat?.image_url && cat.image_url.startsWith("categories/")) {
      await supabase.storage.from("project-images").remove(IMAGE_WIDTHS.map((w) => `${cat.image_url}-${w}.webp`));
    }
    await logActivity(session.userId, "delete", "category", id);
    revalidateCategories();
    return { ok: true, message: "Đã xoá danh mục." };
  });
}
