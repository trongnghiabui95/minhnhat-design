"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/server";

/** Trả lời bình luận với tư cách kiến trúc sư (hiện ngay, có huy hiệu). Bình luận gốc được duyệt luôn. */
export async function replyCommentAction(parentId: string, content: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = z
      .object({ parentId: z.uuid(), content: z.string().trim().min(2, { error: "Nhập nội dung trả lời" }).max(2000) })
      .safeParse({ parentId, content });
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    const supabase = await createClient();
    const { data: parent, error: pe } = await supabase
      .from("comments")
      .select("id, project_id, parent_id, status")
      .eq("id", parsed.data.parentId)
      .single();
    if (pe) throw pe;
    // Cây 2 cấp: trả lời một câu trả lời thì gắn vào bình luận gốc
    const rootId = parent.parent_id ?? parent.id;
    if (parent.status !== "approved") {
      await supabase.from("comments").update({ status: "approved" }).eq("id", parent.id);
    }
    const { error } = await supabase.from("comments").insert({
      project_id: parent.project_id,
      parent_id: rootId,
      author_name: session.profile.full_name || "MINHAT Design",
      content: parsed.data.content,
      status: "approved",
      is_admin_reply: true,
    });
    if (error) throw error;
    await logActivity(session.userId, "reply", "comment", parent.id);
    revalidateTag(CACHE_TAGS.comments);
    revalidatePath("/admin/binh-luan");
    return { ok: true, message: "Đã trả lời." };
  });
}

export async function deleteCommentsAction(ids: string[]): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const list = z.array(z.uuid()).min(1).max(500).parse(ids);
    const supabase = await createClient();
    const { error } = await supabase.from("comments").delete().in("id", list);
    if (error) throw error;
    for (const id of list) await logActivity(session.userId, "delete", "comment", id);
    revalidateTag(CACHE_TAGS.comments);
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Đã xoá ${list.length} bình luận.` };
  });
}
