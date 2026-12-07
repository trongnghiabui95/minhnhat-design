"use client";

import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitLead } from "@/app/actions/lead";
import { track } from "@/lib/analytics";
import { Turnstile } from "@/components/forms/turnstile";
import { BUDGETS, BUILDING_TYPES, LEAD_NEEDS, TIMELINES, type LeadInput } from "@/lib/validation/lead";
import { cn } from "@/lib/utils";

type Field = "email" | "need" | "buildingType" | "area" | "budget" | "timeline" | "message";

const input =
  "h-12 w-full rounded-xs border border-line bg-white px-4 text-base text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-charcoal aria-invalid:border-destructive";
const label = "font-heading text-[0.6875rem] font-medium tracking-brand text-ink-muted uppercase";

/**
 * Form đăng ký tư vấn đầy đủ (nền sáng). Chọn ô hiển thị qua `fields`.
 * Ô bắt buộc: họ tên, số điện thoại, đồng ý liên hệ.
 */
export function LeadForm({
  source,
  fields = ["email", "need", "message"],
  projectId,
  ideabook,
  estimate,
  defaults = {},
  submitLabel = "Gửi yêu cầu tư vấn",
  hotline = "093 266 27 06",
  hotlineTel = "0932662706",
  onSuccess,
  idPrefix = "lead",
}: {
  source: LeadInput["source"];
  fields?: Field[];
  projectId?: string;
  ideabook?: LeadInput["ideabook"];
  estimate?: string;
  defaults?: Partial<Record<Field, string>>;
  submitLabel?: string;
  hotline?: string;
  hotlineTel?: string;
  onSuccess?: () => void;
  idPrefix?: string;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [token, setToken] = useState("");
  const [pending, start] = useTransition();
  const onToken = useCallback((t: string) => setToken(t), []);
  const has = (f: Field) => fields.includes(f);
  const id = (f: string) => `${idPrefix}-${f}`;

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 border border-line bg-white p-6">
        <CheckCircle2 className="size-8 text-walnut-ink" strokeWidth={1} aria-hidden />
        <p className="font-heading text-xl font-light text-ink">Cảm ơn anh/chị! Yêu cầu đã được gửi.</p>
        <p className="text-ink-muted">
          Kiến trúc sư MINHAT Design sẽ liên hệ trong giờ làm việc. Cần gấp, gọi{" "}
          <a href={`tel:${hotlineTel}`} className="font-medium text-ink underline underline-offset-4">
            {hotline}
          </a>
          .
        </p>
      </div>
    );
  }

  const err = (f: string) =>
    errors[f] ? (
      <p id={`${id(f)}-error`} className="mt-1.5 text-sm text-destructive">
        {errors[f]}
      </p>
    ) : null;
  const aria = (f: string) => ({ "aria-invalid": !!errors[f], "aria-describedby": errors[f] ? `${id(f)}-error` : undefined });

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const get = (k: string) => (fd.get(k) as string | null) ?? undefined;
        const payload: LeadInput = {
          fullName: get("fullName") ?? "",
          phone: get("phone") ?? "",
          email: get("email"),
          need: (get("need") || undefined) as LeadInput["need"],
          buildingType: get("buildingType"),
          area: get("area"),
          budget: get("budget"),
          timeline: get("timeline"),
          message: get("message"),
          projectId,
          ideabook,
          estimate,
          source,
          consent: (fd.get("consent") === "on") as true,
          website: get("website") ?? "",
          turnstileToken: token || undefined,
        };
        setFormError(null);
        start(async () => {
          try {
            const r = await submitLead(payload);
            if (r.ok) {
              track("submit_lead", { source });
              setDone(true);
              onSuccess?.();
            } else {
              setErrors(r.fieldErrors ?? {});
              setFormError(r.message);
            }
          } catch {
            setFormError(`Chưa gửi được (mất kết nối?). Vui lòng thử lại hoặc gọi ${hotline}.`);
          }
        });
      }}
    >
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("fullName")} className={label}>
            Họ và tên *
          </label>
          <input id={id("fullName")} name="fullName" autoComplete="name" className={cn(input, "mt-2")} {...aria("fullName")} />
          {err("fullName")}
        </div>
        <div>
          <label htmlFor={id("phone")} className={label}>
            Số điện thoại *
          </label>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" className={cn(input, "mt-2")} {...aria("phone")} />
          {err("phone")}
        </div>
        {has("email") && (
          <div>
            <label htmlFor={id("email")} className={label}>
              Email
            </label>
            <input id={id("email")} name="email" type="email" autoComplete="email" className={cn(input, "mt-2")} {...aria("email")} />
            {err("email")}
          </div>
        )}
        {has("need") && (
          <div>
            <label htmlFor={id("need")} className={label}>
              Nhu cầu
            </label>
            <select id={id("need")} name="need" defaultValue={defaults.need ?? ""} className={cn(input, "mt-2")}>
              <option value="">Chọn nhu cầu</option>
              {LEAD_NEEDS.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
        )}
        {has("buildingType") && (
          <div>
            <label htmlFor={id("buildingType")} className={label}>
              Loại công trình
            </label>
            <select id={id("buildingType")} name="buildingType" defaultValue={defaults.buildingType ?? ""} className={cn(input, "mt-2")}>
              <option value="">Chọn loại công trình</option>
              {BUILDING_TYPES.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
        )}
        {has("area") && (
          <div>
            <label htmlFor={id("area")} className={label}>
              Diện tích (m²)
            </label>
            <input id={id("area")} name="area" inputMode="decimal" defaultValue={defaults.area} className={cn(input, "mt-2")} {...aria("area")} />
            {err("area")}
          </div>
        )}
        {has("budget") && (
          <div>
            <label htmlFor={id("budget")} className={label}>
              Ngân sách dự kiến
            </label>
            <select id={id("budget")} name="budget" defaultValue={defaults.budget ?? ""} className={cn(input, "mt-2")}>
              <option value="">Chọn ngân sách</option>
              {BUDGETS.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
        )}
        {has("timeline") && (
          <div>
            <label htmlFor={id("timeline")} className={label}>
              Thời gian mong muốn
            </label>
            <select id={id("timeline")} name="timeline" defaultValue={defaults.timeline ?? ""} className={cn(input, "mt-2")}>
              <option value="">Chọn thời gian</option>
              {TIMELINES.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {has("message") && (
        <div>
          <label htmlFor={id("message")} className={label}>
            Lời nhắn
          </label>
          <textarea
            id={id("message")}
            name="message"
            rows={4}
            defaultValue={defaults.message}
            placeholder="Kể ngắn về ngôi nhà, số thành viên, phong cách yêu thích…"
            className={cn(input, "mt-2 h-auto py-3 leading-relaxed")}
          />
        </div>
      )}

      <div>
        <div className="flex items-start gap-3">
          <input id={id("consent")} name="consent" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-charcoal" {...aria("consent")} />
          <label htmlFor={id("consent")} className="text-sm leading-relaxed text-ink">
            Tôi đồng ý để MINHAT Design liên hệ tư vấn. Thông tin được bảo mật theo{" "}
            <Link href="/chinh-sach-bao-mat" className="underline underline-offset-4">
              chính sách bảo mật
            </Link>
            . *
          </label>
        </div>
        {err("consent")}
      </div>

      <Turnstile onToken={onToken} />

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xs bg-charcoal px-8 font-heading text-xs font-medium tracking-brand text-cream uppercase transition-colors hover:bg-charcoal-700 disabled:opacity-70 sm:justify-self-start"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? "Đang gửi…" : submitLabel}
      </button>
    </form>
  );
}
