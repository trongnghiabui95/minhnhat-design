"use server";

import { commentSchema, looksLikeSpam, type CommentInput } from "@/lib/validation/comment";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { getClientIp } from "@/lib/request-ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";

export type CommentResult = { ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Gửi bình luận: luôn ở trạng thái "chờ duyệt" (RLS bắt buộc), admin duyệt mới hiện. */
export async function submitCommentAction(input: CommentInput): Promise<CommentResult> {
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    if (fe.website) return { ok: true };
    return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors: fe };
  }
  if (!isSupabaseConfigured) return { ok: false, message: "Hệ thống chưa sẵn sàng." };
  const v = parsed.data;
  const ip = await getClientIp();

  if (!(await verifyTurnstile(v.turnstileToken, ip))) return { ok: false, message: "Xác minh chống spam chưa đạt, vui lòng thử lại." };
  if (!(await rateLimit(`comment:${ip}`, 3, "10 minutes"))) {
    return { ok: false, message: "Bạn đã gửi 3 bình luận trong 10 phút. Vui lòng thử lại sau." };
  }
  if (looksLikeSpam(`${v.name} ${v.content}`)) {
    return { ok: false, message: "Bình luận có nội dung không phù hợp hoặc quá nhiều link." };
  }

  const { error } = await createPublicClient()
    .from("comments")
    .insert({
      project_id: v.projectId,
      parent_id: v.parentId ?? null,
      author_name: v.name,
      author_email: v.email || null,
      content: v.content,
      rating: v.parentId ? null : (v.rating ?? null),
    });
  if (error) {
    console.error("[comment]", error);
    return { ok: false, message: "Chưa gửi được bình luận, vui lòng thử lại." };
  }
  return { ok: true };
}
