"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BadgeCheck, Check, Loader2, MessageSquareReply, ShieldAlert, Star, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { setCommentStatusAction } from "@/app/admin/(panel)/_actions/moderation";
import { COMMENT_STATUS_LABEL } from "@/lib/labels";
import { formatDateTime, timeAgo } from "@/lib/dates";
import type { CommentStatus } from "@/types/database";
import { cn } from "@/lib/utils";
import { deleteCommentsAction, replyCommentAction } from "./actions";

export interface AdminComment {
  id: string;
  project_id: string;
  parent_id: string | null;
  author_name: string;
  author_email: string | null;
  content: string;
  rating: number | null;
  status: CommentStatus;
  is_admin_reply: boolean;
  created_at: string;
  projects: { title: string; slug: string } | null;
}

const btn = "inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-xs text-ink hover:border-charcoal disabled:opacity-50";

function ReplyBox({ id, onDone }: { id: string; onDone: () => void }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="mt-3 grid gap-2">
      <label htmlFor={`reply-${id}`} className="sr-only">
        Nội dung trả lời
      </label>
      <textarea
        id={`reply-${id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Trả lời với tư cách Kiến trúc sư…"
        className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus:border-charcoal"
      />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await replyCommentAction(id, text);
              if (!r.ok) return void toast.error(r.message);
              toast.success(r.message);
              setText("");
              onDone();
            })
          }
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-charcoal px-3 text-xs text-cream disabled:opacity-60"
        >
          {pending && <Loader2 className="size-3.5 animate-spin" />} Gửi trả lời
        </button>
        <button type="button" onClick={onDone} className={btn}>
          Huỷ
        </button>
      </div>
    </div>
  );
}

export function CommentsManager({
  status,
  comments,
  counts,
}: {
  status: CommentStatus;
  comments: AdminComment[];
  counts: Record<CommentStatus, number>;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [replying, setReplying] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.message ?? "Có lỗi");
      if (r.message) toast.success(r.message);
      setSelected(new Set());
      router.refresh();
    });

  const setStatus = (ids: string[], s: "approved" | "spam" | "pending") => run(() => setCommentStatusAction({ ids, status: s }));
  const remove = (ids: string[]) => {
    if (!confirm(`Xoá vĩnh viễn ${ids.length} bình luận (kèm các câu trả lời)?`)) return;
    run(() => deleteCommentsAction(ids));
  };
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const ids = [...selected];

  return (
    <div className="rounded-lg border border-line bg-white">
      <nav aria-label="Lọc bình luận" className="flex gap-1 border-b border-line p-2">
        {(["pending", "approved", "spam"] as const).map((s) => (
          <Link
            key={s}
            href={`/admin/binh-luan?tab=${s}`}
            aria-current={s === status ? "page" : undefined}
            className={cn("rounded-md px-3 py-1.5 text-sm", s === status ? "bg-charcoal text-cream" : "text-ink-muted hover:bg-secondary")}
          >
            {COMMENT_STATUS_LABEL[s]} <span className="tabular-nums opacity-80">({counts[s]})</span>
          </Link>
        ))}
      </nav>

      {comments.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 text-sm">
          <label className="mr-2 flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-charcoal"
              checked={selected.size === comments.length}
              onChange={(e) => setSelected(e.target.checked ? new Set(comments.map((c) => c.id)) : new Set())}
            />
            Chọn tất cả
          </label>
          {selected.size > 0 && (
            <>
              <span className="text-ink-muted">Đã chọn {selected.size}:</span>
              {status !== "approved" && (
                <button type="button" className={btn} disabled={pending} onClick={() => setStatus(ids, "approved")}>
                  <Check className="size-3.5" /> Duyệt
                </button>
              )}
              {status !== "spam" && (
                <button type="button" className={btn} disabled={pending} onClick={() => setStatus(ids, "spam")}>
                  <ShieldAlert className="size-3.5" /> Spam
                </button>
              )}
              <button type="button" className={cn(btn, "text-destructive")} disabled={pending} onClick={() => remove(ids)}>
                <Trash2 className="size-3.5" /> Xoá
              </button>
            </>
          )}
          {pending && <Loader2 className="size-4 animate-spin" aria-label="Đang xử lý" />}
        </div>
      )}

      {comments.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-ink-muted">Không có bình luận nào.</p>
      ) : (
        <ul className="divide-y divide-line">
          {comments.map((c) => (
            <li key={c.id} className={cn("flex gap-3 px-4 py-4", selected.has(c.id) && "bg-secondary/40")}>
              <input
                type="checkbox"
                aria-label={`Chọn bình luận của ${c.author_name}`}
                checked={selected.has(c.id)}
                onChange={() => toggle(c.id)}
                className="mt-1 size-4 accent-charcoal"
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="font-medium text-ink">{c.author_name}</span>
                  {c.is_admin_reply && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-walnut/15 px-2 py-0.5 text-xs text-walnut-ink">
                      <BadgeCheck className="size-3.5" /> Kiến trúc sư
                    </span>
                  )}
                  {c.author_email && <span className="text-xs text-ink-muted">{c.author_email}</span>}
                  {c.rating && (
                    <span className="inline-flex items-center gap-0.5 text-xs text-walnut-ink" aria-label={`${c.rating} sao`}>
                      {c.rating} <Star className="size-3 fill-current" />
                    </span>
                  )}
                  <time className="text-xs text-ink-muted" dateTime={c.created_at} title={formatDateTime(c.created_at)}>
                    {timeAgo(c.created_at)}
                  </time>
                </p>
                {c.projects && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {c.parent_id ? "Trả lời trong" : "Về"}{" "}
                    <Link href={`/du-an/${c.projects.slug}#binh-luan`} target="_blank" className="underline-offset-2 hover:underline">
                      {c.projects.title}
                    </Link>
                  </p>
                )}
                <p className="mt-2 text-sm whitespace-pre-line text-ink">{c.content}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.status !== "approved" && (
                    <button type="button" className={btn} disabled={pending} onClick={() => setStatus([c.id], "approved")}>
                      <Check className="size-3.5" /> Duyệt
                    </button>
                  )}
                  {c.status !== "spam" && !c.is_admin_reply && (
                    <button type="button" className={btn} disabled={pending} onClick={() => setStatus([c.id], "spam")}>
                      <ShieldAlert className="size-3.5" /> Spam
                    </button>
                  )}
                  {c.status !== "pending" && !c.is_admin_reply && (
                    <button type="button" className={btn} disabled={pending} onClick={() => setStatus([c.id], "pending")}>
                      <Undo2 className="size-3.5" /> Về chờ duyệt
                    </button>
                  )}
                  {!c.is_admin_reply && c.status !== "spam" && (
                    <button type="button" className={btn} onClick={() => setReplying(replying === c.id ? null : c.id)}>
                      <MessageSquareReply className="size-3.5" /> Trả lời
                    </button>
                  )}
                  <button type="button" className={cn(btn, "text-destructive")} disabled={pending} onClick={() => remove([c.id])}>
                    <Trash2 className="size-3.5" /> Xoá
                  </button>
                </div>
                {replying === c.id && (
                  <ReplyBox
                    id={c.id}
                    onDone={() => {
                      setReplying(null);
                      router.refresh();
                    }}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
