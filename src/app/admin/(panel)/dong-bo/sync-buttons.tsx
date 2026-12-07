"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Download, Loader2, Play, RefreshCw, RotateCcw, Unplug } from "lucide-react";
import { toast } from "sonner";
import { disconnectAction, exportNowAction, resyncAllAction, retryFailedAction, runQueueNowAction } from "./actions";

const btn = "inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm hover:border-charcoal disabled:opacity-50";

export function SyncButtons({ connected, hasFailed }: { connected: boolean; hasFailed: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(r.message ?? "Xong.");
      else toast.error(r.message ?? "Có lỗi.");
      router.refresh();
    });
  };
  if (!connected) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" className={btn} disabled={pending} onClick={() => run(runQueueNowAction)}>
        <Play className="size-4" /> Chạy hàng đợi ngay
      </button>
      <button type="button" className={btn} disabled={pending} onClick={() => run(resyncAllAction, "Dựng lại toàn bộ Google Sheet và chép đủ ảnh còn thiếu?")}>
        <RefreshCw className="size-4" /> Đồng bộ lại toàn bộ
      </button>
      <button type="button" className={btn} disabled={pending} onClick={() => run(exportNowAction)}>
        <Download className="size-4" /> Xuất Excel ngay
      </button>
      {hasFailed && (
        <button type="button" className={btn} disabled={pending} onClick={() => run(retryFailedAction)}>
          <RotateCcw className="size-4" /> Thử lại việc lỗi
        </button>
      )}
      <button
        type="button"
        className={`${btn} text-destructive`}
        disabled={pending}
        onClick={() => run(disconnectAction, "Ngắt kết nối Google? Website ngừng đồng bộ và ngừng gửi email thông báo (dữ liệu trên Drive vẫn giữ).")}
      >
        <Unplug className="size-4" /> Ngắt kết nối
      </button>
      {pending && <Loader2 className="size-5 animate-spin self-center" aria-label="Đang xử lý" />}
    </div>
  );
}
