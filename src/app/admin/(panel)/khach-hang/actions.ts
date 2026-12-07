"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/server";

export async function updateLeadNoteAction(id: string, note: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const v = z.object({ id: z.uuid(), note: z.string().max(5000) }).parse({ id, note });
    const supabase = await createClient();
    const { error } = await supabase.from("leads").update({ note: v.note.trim() || null }).eq("id", v.id);
    if (error) throw error;
    await logActivity(session.userId, "update", "lead", v.id);
    revalidatePath(`/admin/khach-hang/${v.id}`);
    return { ok: true, message: "Đã lưu ghi chú." };
  });
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("admin");
    const supabase = await createClient();
    const { error } = await supabase.from("leads").delete().eq("id", z.uuid().parse(id));
    if (error) throw error;
    await logActivity(session.userId, "delete", "lead", id);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Đã xoá khách." };
  });
}
