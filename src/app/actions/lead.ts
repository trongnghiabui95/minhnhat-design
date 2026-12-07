"use server";

import { after } from "next/server";
import {
  leadSchema,
  normalizeVnPhone,
  quickLeadSchema,
  type LeadInput,
  type QuickLeadInput,
} from "@/lib/validation/lead";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { getClientIp } from "@/lib/request-ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { notifyNewLead } from "@/lib/notify/lead-notify";
import type { Json } from "@/types/database";

export type LeadActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

const HOTLINE_MSG = "vui lòng thử lại hoặc gọi hotline 093 266 27 06.";

function fieldErrorsOf(issues: { path: PropertyKey[]; message: string }[]) {
  const fe: Record<string, string> = {};
  for (const i of issues) {
    const k = String(i.path[0] ?? "");
    if (k && !fe[k]) fe[k] = i.message;
  }
  return fe;
}

/**
 * Lưu khách đăng ký tư vấn (mọi form trên web).
 * 1) Kiểm tra dữ liệu, bẫy bot, Turnstile, giới hạn tần suất.
 * 2) LƯU LEAD TRƯỚC (RLS: khách chỉ INSERT được, consent bắt buộc).
 * 3) Sau khi trả lời khách mới gửi thông báo Gmail + Telegram (after()); lỗi thì xếp hàng thử lại.
 */
export async function submitLead(input: LeadInput): Promise<LeadActionResult> {
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    const fe = fieldErrorsOf(parsed.error.issues);
    if (fe.website) return { ok: true }; // bot điền ô bẫy: giả vờ thành công
    return { ok: false, message: "Vui lòng kiểm tra lại thông tin.", fieldErrors: fe };
  }
  if (!isSupabaseConfigured) return { ok: false, message: `Hệ thống chưa sẵn sàng, ${HOTLINE_MSG}` };

  const v = parsed.data;
  const ip = await getClientIp();
  if (!(await verifyTurnstile(v.turnstileToken, ip))) {
    return { ok: false, message: "Xác minh chống spam chưa đạt, vui lòng thử lại." };
  }
  if (!(await rateLimit(`lead:${ip}`, 5, "10 minutes"))) {
    return { ok: false, message: `Bạn gửi hơi nhiều lần, ${HOTLINE_MSG}` };
  }

  const parts = [
    v.need ? `Nhu cầu: ${v.need}` : null,
    v.buildingType ? `Loại công trình: ${v.buildingType}` : null,
    v.timeline ? `Thời gian mong muốn: ${v.timeline}` : null,
    v.estimate ? `Ước tính: ${v.estimate}` : null,
    v.message || null,
  ].filter(Boolean);

  const id = crypto.randomUUID();
  const { error } = await createPublicClient()
    .from("leads")
    .insert({
      id,
      full_name: v.fullName,
      phone: normalizeVnPhone(v.phone),
      email: v.email || null,
      message: parts.join("\n") || null,
      project_id: v.projectId ?? null,
      ideabook_json: (v.ideabook ?? null) as Json,
      budget_range: v.budget || null,
      area_m2: v.area ? Number(v.area.replace(",", ".")) : null,
      source: v.source,
      consent: true,
    });
  if (error) {
    console.error("[lead] Lưu khách đăng ký thất bại", error);
    return { ok: false, message: `Chưa gửi được, ${HOTLINE_MSG}` };
  }

  after(async () => {
    try {
      await notifyNewLead(id);
    } catch (e) {
      console.error("[lead] Gửi thông báo lỗi (khách vẫn đã được lưu)", e);
    }
  });
  return { ok: true };
}

/** Form ngắn ở trang chủ. */
export async function submitQuickLead(input: QuickLeadInput): Promise<LeadActionResult> {
  const parsed = quickLeadSchema.safeParse(input);
  if (!parsed.success) {
    const fe = fieldErrorsOf(parsed.error.issues);
    if (fe.website) return { ok: true };
    return { ok: false, message: "Vui lòng kiểm tra lại thông tin.", fieldErrors: fe };
  }
  return submitLead({
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    need: parsed.data.need,
    source: "home-cta",
    consent: true,
  });
}
