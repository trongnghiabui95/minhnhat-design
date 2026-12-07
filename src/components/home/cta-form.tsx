"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitQuickLead } from "@/app/actions/lead";
import { track } from "@/lib/analytics";
import { LEAD_NEEDS, quickLeadSchema, type QuickLeadInput } from "@/lib/validation/lead";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-12 w-full rounded-xs border border-silver/40 bg-transparent px-4 text-base text-cream placeholder:text-silver/70 transition-colors focus:border-cream focus:outline-none aria-invalid:border-[#f0a39b]";
const labelClass = "font-heading text-[0.6875rem] font-medium tracking-brand text-silver-light uppercase";
const errorClass = "mt-2 text-sm text-[#f6b8b0]";

/** Form ngắn: họ tên, số điện thoại, nhu cầu + ô đồng ý liên hệ. */
export function CtaForm({ hotline, hotlineTel }: { hotline: string; hotlineTel: string }) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<QuickLeadInput>({
    resolver: zodResolver(quickLeadSchema),
    defaultValues: { fullName: "", phone: "", need: undefined, website: "" },
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof submitQuickLead>>;
      try {
        result = await submitQuickLead(values);
      } catch {
        setFormError(`Chưa gửi được (mất kết nối?). Vui lòng thử lại hoặc gọi ${hotline}.`);
        return;
      }
      if (result.ok) {
        track("submit_lead", { source: "home-cta" });
        setDone(true);
        reset();
        return;
      }
      for (const [key, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(key as keyof QuickLeadInput, { message });
      }
      setFormError(result.message);
    });
  });

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 border border-silver/30 p-8">
        <CheckCircle2 className="size-8 text-silver-light" strokeWidth={1} aria-hidden />
        <p className="font-heading text-xl font-light text-cream">Cảm ơn anh/chị đã để lại thông tin!</p>
        <p className="text-silver-light">
          Kiến trúc sư MINHAT Design sẽ gọi lại trong giờ làm việc. Cần gấp, anh/chị gọi ngay{" "}
          <a href={`tel:${hotlineTel}`} className="font-medium text-cream underline underline-offset-4">
            {hotline}
          </a>
          .
        </p>
        <button type="button" onClick={() => setDone(false)} className="text-sm text-silver underline underline-offset-4 hover:text-cream">
          Gửi thêm yêu cầu khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      {/* Bẫy bot: người thật không thấy ô này */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="cta-website">Website</label>
        <input id="cta-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="cta-name" className={labelClass}>
            Họ và tên
          </label>
          <input
            id="cta-name"
            autoComplete="name"
            placeholder="Nguyễn Văn A"
            aria-invalid={!!errors.fullName}
            aria-describedby={errors.fullName ? "cta-name-error" : undefined}
            className={cn(fieldClass, "mt-2")}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p id="cta-name-error" className={errorClass}>
              {errors.fullName.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cta-phone" className={labelClass}>
            Số điện thoại
          </label>
          <input
            id="cta-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="09xx xxx xxx"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "cta-phone-error" : undefined}
            className={cn(fieldClass, "mt-2")}
            {...register("phone")}
          />
          {errors.phone && (
            <p id="cta-phone-error" className={errorClass}>
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="cta-need" className={labelClass}>
          Nhu cầu
        </label>
        <select
          id="cta-need"
          defaultValue=""
          aria-invalid={!!errors.need}
          aria-describedby={errors.need ? "cta-need-error" : undefined}
          className={cn(fieldClass, "mt-2 appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10")}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23C8C7C3' stroke-width='1.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          }}
          {...register("need")}
        >
          <option value="" disabled className="text-ink">
            Chọn nhu cầu
          </option>
          {LEAD_NEEDS.map((n) => (
            <option key={n} value={n} className="text-ink">
              {n}
            </option>
          ))}
        </select>
        {errors.need && (
          <p id="cta-need-error" className={errorClass}>
            {errors.need.message}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="cta-consent"
            type="checkbox"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "cta-consent-error" : undefined}
            className="checkbox-brand mt-0.5"
            {...register("consent")}
          />
          <label htmlFor="cta-consent" className="text-sm leading-relaxed text-silver-light">
            Tôi đồng ý để MINHAT Design liên hệ tư vấn. Thông tin được bảo mật theo{" "}
            <Link href="/chinh-sach-bao-mat" className="text-cream underline underline-offset-4">
              chính sách bảo mật
            </Link>
            .
          </label>
        </div>
        {errors.consent && (
          <p id="cta-consent-error" className={errorClass}>
            {errors.consent.message}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="text-sm text-[#f6b8b0]">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xs bg-cream px-8 font-heading text-xs font-medium tracking-brand text-charcoal uppercase transition-colors hover:bg-silver-light disabled:opacity-70 sm:justify-self-start"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? "Đang gửi…" : "Nhận tư vấn miễn phí"}
      </button>
    </form>
  );
}
