/** Biến môi trường công khai của Supabase (có thể thiếu khi chạy thử giao diện). */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Cho Google lập chỉ mục. Chỉ bật ("true") khi đã thay dữ liệu mẫu bằng dữ liệu thật. */
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
