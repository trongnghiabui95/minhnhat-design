"use client";

import { useTransition } from "react";
import { Check, Loader2, PhoneCall, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { setCommentStatusAction, setLeadStatusAction } from "@/app/admin/(panel)/_actions/moderation";

const btn =
  "inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-xs text-ink transition-colors hover:border-charcoal disabled:opacity-50";

export function LeadContactedButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={btn}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await setLeadStatusAction({ ids: [id], status: "contacted" });
          if (r.ok) toast.success("Đã chuyển sang “Đã liên hệ”.");
          else toast.error(r.message);
        })
      }
    >
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : <PhoneCall className="size-3.5" strokeWidth={1.5} />}
      Đã liên hệ
    </button>
  );
}

export function CommentModerationButtons({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const run = (status: "approved" | "spam") =>
    start(async () => {
      const r = await setCommentStatusAction({ ids: [id], status });
      if (r.ok) toast.success(status === "approved" ? "Đã duyệt bình luận." : "Đã đánh dấu spam.");
      else toast.error(r.message);
    });
  return (
    <div className="flex gap-2">
      <button type="button" className={btn} disabled={pending} onClick={() => run("approved")}>
        <Check className="size-3.5" strokeWidth={1.5} /> Duyệt
      </button>
      <button type="button" className={btn} disabled={pending} onClick={() => run("spam")}>
        <ShieldAlert className="size-3.5" strokeWidth={1.5} /> Spam
      </button>
    </div>
  );
}
