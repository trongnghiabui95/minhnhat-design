// zod/mini: cùng thư viện zod nhưng nhẹ hơn nhiều khi chạy trên trình duyệt (form công khai).
import * as z from "zod/mini";

/** Chuẩn hoá số điện thoại VN về dạng 0xxxxxxxxx (bỏ khoảng trắng, dấu chấm, +84). */
export function normalizeVnPhone(input: string): string {
  const digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+84")) return `0${digits.slice(3)}`;
  if (digits.startsWith("84") && digits.length === 11) return `0${digits.slice(2)}`;
  return digits;
}

/** Di động 03/05/07/08/09 (10 số) hoặc cố định 02x (11 số). */
export function isValidVnPhone(input: string): boolean {
  return /^0(?:[35789]\d{8}|2\d{9})$/.test(normalizeVnPhone(input));
}

export const LEAD_NEEDS = [
  "Thiết kế nội thất",
  "Thiết kế kiến trúc",
  "Thi công trọn gói",
  "Cải tạo nhà",
  "Khác",
] as const;

export const BUILDING_TYPES = ["Căn hộ chung cư", "Nhà phố", "Biệt thự", "Văn phòng", "Nhà hàng – cà phê", "Khác"] as const;
export const BUDGETS = ["Dưới 300 triệu", "300 – 500 triệu", "500 triệu – 1 tỷ", "1 – 3 tỷ", "Trên 3 tỷ", "Chưa xác định"] as const;
export const TIMELINES = ["Càng sớm càng tốt", "Trong 1 – 3 tháng", "3 – 6 tháng tới", "Chưa xác định"] as const;
export const LEAD_SOURCES = ["home-cta", "contact", "project", "estimator", "ideabook"] as const;

const optText = (max: number) => z.optional(z.string().check(z.trim(), z.maxLength(max)));

const fullName = z.string().check(
  z.trim(),
  z.minLength(2, { error: "Vui lòng nhập họ tên" }),
  z.maxLength(100, { error: "Họ tên tối đa 100 ký tự" }),
);
const phone = z.string().check(z.trim(), z.refine(isValidVnPhone, { error: "Số điện thoại chưa đúng (vd. 093 266 27 06)" }));
const consent = z.literal(true, { error: "Vui lòng đồng ý để chúng tôi liên hệ tư vấn" });
const email = z.optional(
  z.string().check(
    z.trim(),
    z.refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), { error: "Email chưa đúng" }),
  ),
);

/** Form ngắn ở cuối trang chủ: họ tên, điện thoại, nhu cầu, đồng ý liên hệ. */
export const quickLeadSchema = z.object({
  fullName,
  phone,
  need: z.enum(LEAD_NEEDS, { error: "Vui lòng chọn nhu cầu" }),
  consent,
  // Bẫy bot: ô ẩn, người thật không điền
  website: z.optional(z.string().check(z.maxLength(0))),
});
export type QuickLeadInput = z.input<typeof quickLeadSchema>;

/** Form đầy đủ (trang liên hệ, "thiết kế tương tự", ước tính chi phí, bộ sưu tập ý tưởng). */
export const leadSchema = z.object({
  fullName,
  phone,
  email,
  need: z.optional(z.enum(LEAD_NEEDS)),
  buildingType: optText(60),
  area: z.optional(
    z.string().check(
      z.trim(),
      z.refine((v) => v === "" || (/^\d+([.,]\d+)?$/.test(v) && Number(v.replace(",", ".")) > 0 && Number(v.replace(",", ".")) < 100000), {
        error: "Diện tích không hợp lệ",
      }),
    ),
  ),
  budget: optText(60),
  timeline: optText(60),
  message: optText(2000),
  projectId: z.optional(z.string().check(z.regex(/^[0-9a-f-]{36}$/i))),
  ideabook: z.optional(z.array(z.object({ type: z.string(), id: z.string(), slug: z.string(), title: z.string(), storagePath: z.nullable(z.string()) }))),
  estimate: optText(300),
  source: z.enum(LEAD_SOURCES),
  consent,
  website: z.optional(z.string().check(z.maxLength(0))),
  turnstileToken: optText(4000),
});
export type LeadInput = z.input<typeof leadSchema>;
