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

/** Form ngắn ở cuối trang chủ: họ tên, điện thoại, nhu cầu, đồng ý liên hệ. */
export const quickLeadSchema = z.object({
  fullName: z
    .string()
    .check(
      z.trim(),
      z.minLength(2, { error: "Vui lòng nhập họ tên" }),
      z.maxLength(100, { error: "Họ tên tối đa 100 ký tự" }),
    ),
  phone: z.string().check(z.trim(), z.refine(isValidVnPhone, { error: "Số điện thoại chưa đúng (vd. 093 266 27 06)" })),
  need: z.enum(LEAD_NEEDS, { error: "Vui lòng chọn nhu cầu" }),
  consent: z.literal(true, { error: "Vui lòng đồng ý để chúng tôi liên hệ tư vấn" }),
  // Bẫy bot: ô ẩn, người thật không điền
  website: z.optional(z.string().check(z.maxLength(0))),
});

export type QuickLeadInput = z.input<typeof quickLeadSchema>;
