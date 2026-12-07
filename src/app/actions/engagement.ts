"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

const id = z.uuid();

/** Thích / bỏ thích (không cần đăng nhập; trình duyệt nhớ bằng localStorage). */
export async function changeLikeAction(projectId: string, delta: 1 | -1): Promise<number | null> {
  if (!id.safeParse(projectId).success || (delta !== 1 && delta !== -1)) return null;
  const { data, error } = await createPublicClient().rpc("change_project_like", { p_project_id: projectId, p_delta: delta });
  if (error) {
    console.error("[like]", error);
    return null;
  }
  return data;
}

/** Lưu / bỏ lưu dự án vào bộ sưu tập ý tưởng (đếm để admin xem "lưu nhiều"). */
export async function changeSaveAction(projectId: string, delta: 1 | -1): Promise<void> {
  if (!id.safeParse(projectId).success || (delta !== 1 && delta !== -1)) return;
  const { error } = await createPublicClient().rpc("change_project_save", { p_project_id: projectId, p_delta: delta });
  if (error) console.error("[save]", error);
}
