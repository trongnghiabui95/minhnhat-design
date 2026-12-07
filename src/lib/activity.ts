import "server-only";

import { createClient } from "@/lib/supabase/server";

/** Ghi nhật ký thao tác admin (activity_logs). Lỗi ghi log không làm hỏng thao tác chính. */
export async function logActivity(userId: string, action: string, entity: string, entityId?: string | number | null) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("activity_logs")
      .insert({ user_id: userId, action, entity, entity_id: entityId == null ? null : String(entityId) });
    if (error) console.error("[activity] Không ghi được nhật ký", error);
  } catch (error) {
    console.error("[activity] Không ghi được nhật ký", error);
  }
}
