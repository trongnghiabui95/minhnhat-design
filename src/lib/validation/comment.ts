import * as z from "zod/mini";

export const commentSchema = z.object({
  projectId: z.string().check(z.regex(/^[0-9a-f-]{36}$/i)),
  parentId: z.optional(z.string().check(z.regex(/^[0-9a-f-]{36}$/i))),
  name: z.string().check(z.trim(), z.minLength(2, { error: "Vui lòng nhập tên" }), z.maxLength(80, { error: "Tên tối đa 80 ký tự" })),
  email: z.optional(
    z.string().check(
      z.trim(),
      z.refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), { error: "Email chưa đúng" }),
    ),
  ),
  content: z.string().check(
    z.trim(),
    z.minLength(5, { error: "Bình luận quá ngắn" }),
    z.maxLength(2000, { error: "Tối đa 2000 ký tự" }),
  ),
  rating: z.optional(z.number().check(z.int(), z.gte(1), z.lte(5))),
  website: z.optional(z.string().check(z.maxLength(0))),
  turnstileToken: z.optional(z.string()),
});
export type CommentInput = z.input<typeof commentSchema>;

/** Từ khoá cấm (spam, cờ bạc, quảng cáo...). Có thể bổ sung. */
const BANNED = [
  "casino",
  "cá cược",
  "ca cuoc",
  "cá độ",
  "lô đề",
  "nổ hũ",
  "tài xỉu",
  "viagra",
  "porn",
  "sex",
  "vay tiền nhanh",
  "kiếm tiền online",
  "bit.ly",
  "tinyurl",
];

/** true nếu nội dung có từ cấm hoặc quá nhiều link (dấu hiệu spam). */
export function looksLikeSpam(text: string): boolean {
  const t = text.toLowerCase();
  if (BANNED.some((w) => t.includes(w))) return true;
  return (t.match(/https?:\/\//g) ?? []).length > 1;
}
