import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Thêm việc đặc biệt vào hàng đợi đồng bộ Google Drive (bảng sync_jobs, Prompt 16),
 * ví dụ "full.resync", "export.xlsx", "image.copy" (ảnh gốc).
 * Thay đổi dữ liệu thường (dự án, khách, bình luận...) do trigger trong DB tự xếp việc.
 * Không bao giờ làm hỏng thao tác chính: lỗi chỉ ghi log.
 */
export async function enqueueSync(type: string, payload: Record<string, unknown> = {}) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("sync_jobs").insert({ type, payload: payload as never });
    if (error) console.error("[sync] Không thêm được việc đồng bộ", type, error);
  } catch (error) {
    console.error("[sync] Không thêm được việc đồng bộ", type, error);
  }
}
