import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Giới hạn tần suất theo khoá (vd. "comment:<ip>"). Cần SUPABASE_SERVICE_ROLE_KEY;
 * thiếu khoá hoặc lỗi DB thì cho qua (không chặn khách thật), có ghi log.
 */
export async function rateLimit(key: string, limit: number, windowSql: string): Promise<boolean> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return true;
  try {
    const { data, error } = await createAdminClient().rpc("rate_limit_take", { p_key: key, p_limit: limit, p_window: windowSql });
    if (error) throw error;
    return data !== false;
  } catch (e) {
    console.error("[rate-limit]", e);
    return true;
  }
}
