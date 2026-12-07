import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({ error: "Email chưa đúng" }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Vui lòng nhập mật khẩu" }),
  next: z.string().optional(),
});

export const forgotSchema = z.object({
  email: z.email({ error: "Email chưa đúng" }).trim().toLowerCase(),
});

export const newPasswordSchema = z
  .object({
    password: z.string().min(10, { error: "Mật khẩu cần ít nhất 10 ký tự" }).max(72, { error: "Tối đa 72 ký tự" }),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { error: "Mật khẩu nhập lại không khớp", path: ["confirm"] });

/** Chỉ cho chuyển tới đường dẫn trong /admin (tránh open redirect). */
export function safeAdminPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/admin") || next.startsWith("//") || next.includes("\\")) return "/admin";
  if (next.startsWith("/admin/login")) return "/admin";
  return next;
}
