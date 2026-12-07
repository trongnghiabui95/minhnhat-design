"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { setLeadStatusAction } from "@/app/admin/(panel)/_actions/moderation";
import { LEAD_STATUSES, LEAD_STATUS_LABEL } from "@/lib/labels";
import type { LeadStatus } from "@/types/database";
import { inputClass } from "@/components/admin/form-field";
import { deleteLeadAction, updateLeadNoteAction } from "../actions";

export function LeadStatusControl({ id, status }: { id: string; status: LeadStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-muted">Trạng thái</span>
      <select
        defaultValue={status}
        disabled={pending}
        onChange={(e) =>
          start(async () => {
            const r = await setLeadStatusAction({ ids: [id], status: e.target.value });
            if (r.ok) toast.success("Đã cập nhật trạng thái.");
            else toast.error(r.message);
            router.refresh();
          })
        }
        className={`${inputClass} w-40`}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {LEAD_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function LeadNoteForm({ id, note }: { id: string; note: string }) {
  const [value, setValue] = useState(note);
  const [pending, start] = useTransition();
  return (
    <section className="rounded-lg border border-line bg-white p-5">
      <label htmlFor="note" className="text-sm font-medium text-ink">
        Ghi chú nội bộ
      </label>
      <p className="text-xs text-ink-muted">Chỉ người quản trị thấy.</p>
      <textarea
        id="note"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={8}
        className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus:border-charcoal"
        placeholder="Đã gọi lần 1, hẹn khảo sát thứ 7…"
      />
      <button
        type="button"
        disabled={pending || value === note}
        onClick={() =>
          start(async () => {
            const r = await updateLeadNoteAction(id, value);
            if (r.ok) toast.success(r.message);
            else toast.error(r.message);
          })
        }
        className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-md bg-charcoal px-3 text-sm text-cream disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />} Lưu ghi chú
      </button>
    </section>
  );
}

export function DeleteLeadButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm(`Xoá vĩnh viễn khách "${name}"?`)) return;
        start(async () => {
          const r = await deleteLeadAction(id);
          if (!r.ok) return void toast.error(r.message);
          toast.success(r.message);
          router.push("/admin/khach-hang");
        });
      }}
      className="mt-8 inline-flex h-9 items-center gap-1.5 rounded-md border border-destructive/40 bg-white px-3 text-sm text-destructive"
    >
      <Trash2 className="size-4" /> Xoá khách
    </button>
  );
}
