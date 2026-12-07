import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/slug";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Tối đa ${max} ký tự` })
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine((v) => !v || /^https:\/\//.test(v), { error: "Link phải bắt đầu bằng https://" });

const optionalNumber = (min: number, max: number, msg: string) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined || Number.isNaN(v) ? null : Number(v)),
    z.number({ error: msg }).min(min, { error: msg }).max(max, { error: msg }).nullable(),
  );

export const PROJECT_STATUSES = ["draft", "published", "archived"] as const;

export const projectSchema = z.object({
  title: z.string().trim().min(2, { error: "Nhập tên dự án" }).max(200, { error: "Tối đa 200 ký tự" }),
  slug: z
    .string()
    .trim()
    .min(2, { error: "Nhập đường dẫn" })
    .max(80, { error: "Tối đa 80 ký tự" })
    .regex(SLUG_PATTERN, { error: "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang" }),
  summary: optionalText(500),
  location: optionalText(200),
  area_m2: optionalNumber(1, 100000, "Diện tích không hợp lệ"),
  year: optionalNumber(1990, 2100, "Năm không hợp lệ"),
  budget_range: optionalText(100),
  budget_million: optionalNumber(0, 1_000_000, "Ngân sách không hợp lệ"),
  building_type: optionalText(100),
  architect: optionalText(100),
  category_ids: z.array(z.uuid()).max(30).default([]),
  client_brief: optionalText(5000),
  solution: optionalText(5000),
  content_json: z.any().nullable().optional(),
  materials: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  color_palette: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, { error: "Mã màu dạng #RRGGBB" }))
    .max(12)
    .default([]),
  video_url: optionalUrl,
  tour360_url: optionalUrl,
  seo_title: optionalText(70),
  seo_description: optionalText(200),
  status: z.enum(PROJECT_STATUSES).default("draft"),
  is_featured: z.boolean().default(false),
  published_at: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), { error: "Ngày giờ không hợp lệ" }),
});

export type ProjectInput = z.input<typeof projectSchema>;
export type ProjectValues = z.output<typeof projectSchema>;
