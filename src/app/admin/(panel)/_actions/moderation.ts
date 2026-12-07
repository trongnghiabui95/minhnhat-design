"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/server";
import { LEAD_STATUSES } from "@/lib/labels";

const ids = z.array(z.uuid()).min(1).max(200);

/** Đổi trạng thái khách đăng ký (dashboard, danh sách, kanban). */
export async function setLeadStatusAction(input: { ids: string[]; status: string }): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = z.object({ ids, status: z.enum(LEAD_STATUSES) }).safeParse(input);
    if (!parsed.success) return { ok: false, message: "Dữ liệu không hợp lệ." };
    const supabase = await createClient();
    const { error } = await supabase.from("leads").update({ status: parsed.data.status }).in("id", parsed.data.ids);
    if (error) throw error;
    for (const id of parsed.data.ids) {
      await logActivity(session.userId, "status", "lead", id);
    }
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Đã cập nhật trạng thái." };
  });
}

/** Duyệt / đánh dấu spam / đưa về chờ duyệt bình luận. */
export async function setCommentStatusAction(input: {
  ids: string[];
  status: "approved" | "spam" | "pending";
}): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = z.object({ ids, status: z.enum(["approved", "spam", "pending"]) }).safeParse(input);
    if (!parsed.success) return { ok: false, message: "Dữ liệu không hợp lệ." };
    const supabase = await createClient();
    const { error } = await supabase.from("comments").update({ status: parsed.data.status }).in("id", parsed.data.ids);
    if (error) throw error;
    const action = parsed.data.status === "approved" ? "approve" : parsed.data.status === "spam" ? "spam" : "status";
    for (const id of parsed.data.ids) {
      await logActivity(session.userId, action, "comment", id);
    }
    revalidateTag(CACHE_TAGS.comments);
    revalidatePath("/admin", "layout");
    return { ok: true, message: parsed.data.status === "approved" ? "Đã duyệt." : "Đã cập nhật." };
  });
}
