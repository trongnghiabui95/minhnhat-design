"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/server";
import { postSchema, type PostInput } from "@/lib/validation/post";
import type { Json } from "@/types/database";

export async function savePostAction(id: string | null, input: PostInput): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = postSchema.safeParse(input);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
      return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors: fe };
    }
    const v = { ...parsed.data, content_json: (parsed.data.content_json ?? null) as Json };
    const supabase = await createClient();
    const { data: dup } = await supabase.from("posts").select("id").eq("slug", v.slug).neq("id", id ?? "").maybeSingle();
    if (dup) return { ok: false, message: "Đường dẫn đã dùng.", fieldErrors: { slug: "Đường dẫn đã dùng cho bài khác" } };
    let postId = id;
    if (id) {
      const { error } = await supabase.from("posts").update(v).eq("id", id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from("posts").insert({ ...v, created_by: session.userId }).select("id").single();
      if (error) throw error;
      postId = data.id;
    }
    await logActivity(session.userId, id ? "update" : "create", "post", postId);
    revalidateTag("posts");
    revalidatePath("/blog", "layout");
    revalidatePath("/admin/bai-viet");
    return { ok: true, message: "Đã lưu bài viết.", data: { id: postId! } };
  });
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const supabase = await createClient();
    const { error } = await supabase.from("posts").delete().eq("id", z.uuid().parse(id));
    if (error) throw error;
    await logActivity(session.userId, "delete", "post", id);
    revalidateTag("posts");
    revalidatePath("/blog", "layout");
    return { ok: true, message: "Đã xoá bài viết." };
  });
}
