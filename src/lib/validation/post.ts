import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/slug";

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Tối đa ${max} ký tự` })
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const postSchema = z.object({
  title: z.string().trim().min(2, { error: "Nhập tiêu đề" }).max(200),
  slug: z.string().trim().regex(SLUG_PATTERN, { error: "Chỉ chữ thường không dấu, số, gạch ngang" }).max(80),
  excerpt: opt(500),
  content_json: z.any().nullable().optional(),
  cover_path: opt(500),
  cover_alt: opt(200),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seo_title: opt(70),
  seo_description: opt(200),
});
export type PostInput = z.input<typeof postSchema>;
