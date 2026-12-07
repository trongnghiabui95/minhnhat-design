import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, { error: `Tối đa ${max} ký tự` });
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//.test(v), { error: "Link phải bắt đầu bằng http(s)://" });
const phone = z
  .string()
  .trim()
  .regex(/^[0-9 .+]{8,20}$/, { error: "Số điện thoại chưa đúng" });
const nonNeg = z.coerce.number({ error: "Nhập số" }).min(0, { error: "Không âm" });

/** Mỗi key của site_settings có một schema; is_public quyết định khách có đọc được không. */
export const SETTINGS = {
  company: {
    isPublic: true,
    schema: z.object({
      name: text(100).min(1, { error: "Nhập tên" }),
      tagline: text(100),
      owner: text(100),
      address: text(300),
      email: z.union([z.literal(""), z.email({ error: "Email chưa đúng" })]),
      working_hours: text(200),
      map_embed_url: url,
    }),
  },
  contact: {
    isPublic: true,
    schema: z.object({
      hotline: phone,
      zalo_url: url,
      facebook_url: url,
      messenger_url: url,
    }),
  },
  notifications: {
    isPublic: false, // danh sách người nhận: chỉ admin thấy
    schema: z.object({
      emails: z.array(z.email({ error: "Email chưa đúng" })).max(10),
      telegram_chat_ids: z.array(z.string().trim().regex(/^-?\d{4,20}$/, { error: "Chat ID là dãy số" })).max(10),
    }),
  },
  home_hero: {
    isPublic: true,
    schema: z.object({
      title: text(120).min(1, { error: "Nhập tiêu đề" }),
      subtitle: text(200),
      project_slug: text(80),
      video_url: url,
    }),
  },
  stats: {
    isPublic: true,
    schema: z.object({
      years_experience: nonNeg,
      projects_completed: nonNeg,
      area_designed_m2: nonNeg,
      satisfaction_percent: nonNeg.max(100, { error: "Tối đa 100" }),
    }),
  },
  process_steps: {
    isPublic: true,
    schema: z.array(z.object({ title: text(60).min(1, { error: "Nhập tên bước" }), description: text(300) })).min(1).max(10),
  },
  testimonials: {
    isPublic: true,
    schema: z
      .array(
        z.object({
          name: text(80).min(1, { error: "Nhập tên khách" }),
          project: text(120),
          content: text(600).min(1, { error: "Nhập nội dung" }),
          rating: z.coerce.number().int().min(1).max(5),
        }),
      )
      .max(20),
  },
  partners: {
    isPublic: true,
    schema: z.array(z.object({ name: text(80).min(1, { error: "Nhập tên" }), logo_url: text(500).min(1, { error: "Tải logo" }), url })).max(30),
  },
  estimate_prices: {
    isPublic: true,
    schema: z.object({
      unit: z.literal("VND/m2").default("VND/m2"),
      levels: z.object({
        basic: z.object({ label: text(40), price_per_m2: nonNeg }),
        standard: z.object({ label: text(40), price_per_m2: nonNeg }),
        premium: z.object({ label: text(40), price_per_m2: nonNeg }),
      }),
    }),
  },
  watermark: {
    isPublic: true,
    schema: z.object({ enabled: z.boolean() }),
  },
} as const;

export type SettingKey = keyof typeof SETTINGS;
export const SETTING_KEYS = Object.keys(SETTINGS) as SettingKey[];
