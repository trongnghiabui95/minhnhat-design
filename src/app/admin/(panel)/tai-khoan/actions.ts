"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole, runAction, type ActionResult } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";

const nameSchema = z.object({ fullName: z.string().trim().min(2, { error: "Tên tối thiểu 2 ký tự" }).max(80) });

/** Người dùng tự đổi họ tên hiển thị (RLS profiles_update_self; trigger chặn đổi vai trò). */
export async function updateMyNameAction(input: { fullName: string }): Promise<ActionResult> {
  return runAction(async () => {
    const session = await requireRole("editor");
    const parsed = nameSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: parsed.data.fullName })
      .eq("id", session.userId);
    if (error) throw error;
    await logActivity(session.userId, "update", "profile", session.userId);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Đã lưu họ tên." };
  });
}
