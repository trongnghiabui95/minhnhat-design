import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Supabase client cho Server Components, Server Actions, Route Handlers.
 * Đọc/ghi cookie phiên đăng nhập; quyền do RLS quyết định.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Gọi từ Server Component: không ghi được cookie, middleware sẽ làm mới phiên.
        }
      },
    },
  });
}

/**
 * Client ẩn danh, không đụng cookie: dùng cho dữ liệu công khai được cache
 * (unstable_cache / ISR), vì trong hàm cache không được đọc cookies().
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
