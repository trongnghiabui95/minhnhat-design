"use server";

import { quickLeadSchema, normalizeVnPhone, type QuickLeadInput } from "@/lib/validation/lead";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

export type LeadActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof QuickLeadInput, string>> };

/**
 * Lưu khách đăng ký tư vấn từ form ngắn trang chủ.
 * LƯU LEAD TRƯỚC; thông báo Gmail/Telegram (Prompt 6) chạy sau và không được làm hỏng việc lưu.
 * Chống spam đầy đủ (Turnstile, giới hạn tần suất) bổ sung ở Prompt 5/14.
 */
export async function submitQuickLead(input: QuickLeadInput): Promise<LeadActionResult> {
  const parsed = quickLeadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof QuickLeadInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof QuickLeadInput;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    // Bot điền ô bẫy: giả vờ thành công, không lưu
    if (fieldErrors.website) return { ok: true };
    return { ok: false, message: "Vui lòng kiểm tra lại thông tin.", fieldErrors };
  }

  if (!isSupabaseConfigured) {
    return { ok: false, message: "Hệ thống chưa sẵn sàng, vui lòng gọi hotline 093 266 27 06." };
  }

  const { fullName, phone, need } = parsed.data;
  const supabase = createPublicClient();
  // Không dùng .select(): khách không có quyền đọc lại bảng leads (RLS)
  const { error } = await supabase.from("leads").insert({
    full_name: fullName,
    phone: normalizeVnPhone(phone),
    message: `Nhu cầu: ${need}`,
    source: "home-cta",
    consent: true,
  });

  if (error) {
    console.error("[lead] Lưu khách đăng ký thất bại", error);
    return { ok: false, message: "Chưa gửi được, vui lòng thử lại hoặc gọi hotline 093 266 27 06." };
  }

  // TODO(Prompt 6): xếp việc gửi thông báo Gmail + Telegram (không chờ, lỗi thì thử lại).
  return { ok: true };
}
