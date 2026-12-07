"use client";

import { useCallback, useState, useTransition } from "react";
import { BadgeCheck, Loader2, Star } from "lucide-react";
import { submitCommentAction } from "@/app/actions/comment";
import { Turnstile } from "@/components/forms/turnstile";
import type { PublicComment } from "@/lib/data/project-detail";
import { cn } from "@/lib/utils";

const input =
  "w-full rounded-xs border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-muted/60 focus:border-charcoal aria-invalid:border-destructive";

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  if (!onChange)
    return (
      <span className="inline-flex gap-0.5 text-walnut-ink" aria-label={`${value} trên 5 sao`} role="img">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={cn("size-3.5", n <= value ? "fill-current" : "opacity-30")} strokeWidth={1} aria-hidden />
        ))}
      </span>
    );
  return (
    <div role="radiogroup" aria-label="Chấm sao (tuỳ chọn)" className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} sao`}
          onClick={() => onChange(value === n ? 0 : n)}
          className="text-walnut-ink"
        >
          <Star className={cn("size-6", n <= value ? "fill-current" : "opacity-30")} strokeWidth={1} />
        </button>
      ))}
    </div>
  );
}

function CommentForm({ projectId, parentId, onDone, compact }: { projectId: string; parentId?: string; onDone?: () => void; compact?: boolean }) {
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [token, setToken] = useState("");
  const [pending, start] = useTransition();
  const onToken = useCallback((t: string) => setToken(t), []);
  const prefix = parentId ? `reply-${parentId}` : "comment";

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const r = await submitCommentAction({
            projectId,
            parentId,
            name: String(fd.get("name") ?? ""),
            email: String(fd.get("email") ?? ""),
            content: String(fd.get("content") ?? ""),
            rating: rating || undefined,
            website: String(fd.get("website") ?? ""),
            turnstileToken: token || undefined,
          });
          if (r.ok) {
            form.reset();
            setRating(0);
            setErrors({});
            setMsg({ ok: true, text: "Cảm ơn bạn! Bình luận sẽ hiển thị sau khi được duyệt." });
            onDone?.();
          } else {
            setErrors(r.fieldErrors ?? {});
            setMsg({ ok: false, text: r.message });
          }
        });
      }}
    >
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${prefix}-name`} className="text-sm text-ink">
            Tên của bạn *
          </label>
          <input id={`${prefix}-name`} name="name" autoComplete="name" aria-invalid={!!errors.name} className={cn(input, "mt-1.5 h-11")} />
          {errors.name && <p className="mt-1 text-sm text-destructive">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${prefix}-email`} className="text-sm text-ink">
            Email <span className="text-ink-muted">(không hiển thị công khai)</span>
          </label>
          <input id={`${prefix}-email`} name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} className={cn(input, "mt-1.5 h-11")} />
          {errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor={`${prefix}-content`} className="text-sm text-ink">
          {parentId ? "Trả lời *" : "Bình luận *"}
        </label>
        <textarea id={`${prefix}-content`} name="content" rows={compact ? 3 : 4} aria-invalid={!!errors.content} className={cn(input, "mt-1.5 py-3 leading-relaxed")} />
        {errors.content && <p className="mt-1 text-sm text-destructive">{errors.content}</p>}
      </div>
      {!parentId && <Stars value={rating} onChange={setRating} />}
      <Turnstile onToken={onToken} />
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={cn("text-sm", msg.ok ? "text-green-800" : "text-destructive")}>
          {msg.text}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 justify-self-start rounded-xs bg-charcoal px-6 font-heading text-xs tracking-brand-tight text-cream uppercase disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Gửi
      </button>
    </form>
  );
}

const fmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

function CommentItem({ c }: { c: PublicComment }) {
  return (
    <div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="font-medium text-ink">{c.author_name}</span>
        {c.is_admin_reply && (
          <span className="inline-flex items-center gap-1 rounded-full bg-walnut/12 px-2 py-0.5 text-xs text-walnut-ink">
            <BadgeCheck className="size-3.5" aria-hidden /> Kiến trúc sư
          </span>
        )}
        {c.rating ? <Stars value={c.rating} /> : null}
        <time dateTime={c.created_at} className="text-xs text-ink-muted">
          {fmt.format(new Date(c.created_at))}
        </time>
      </p>
      <p className="mt-2 leading-relaxed whitespace-pre-line text-ink">{c.content}</p>
    </div>
  );
}

/** Bình luận: hiển thị bình luận đã duyệt dạng cây 2 cấp + form gửi (chờ duyệt). */
export function Comments({ projectId, comments }: { projectId: string; comments: (PublicComment & { replies: PublicComment[] })[] }) {
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const count = comments.reduce((s, c) => s + 1 + c.replies.length, 0);
  return (
    <section id="binh-luan" aria-labelledby="comments-title" className="scroll-mt-24">
      <h2 id="comments-title" className="text-h2 font-light text-ink">
        Bình luận {count > 0 && <span className="text-ink-muted">({count})</span>}
      </h2>
      {comments.length > 0 && (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {comments.map((c) => (
            <li key={c.id} className="py-6">
              <CommentItem c={c} />
              {c.replies.length > 0 && (
                <ul className="mt-5 grid gap-5 border-l border-line pl-5 sm:ml-4">
                  {c.replies.map((r) => (
                    <li key={r.id}>
                      <CommentItem c={r} />
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="mt-3 text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline">
                Trả lời
              </button>
              {replyTo === c.id && (
                <div className="mt-4 sm:ml-4">
                  <CommentForm projectId={projectId} parentId={c.id} compact />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10">
        <h3 className="mb-5 font-heading text-h3 font-normal">Chia sẻ cảm nhận của bạn</h3>
        <CommentForm projectId={projectId} />
      </div>
    </section>
  );
}
