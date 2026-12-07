import "server-only";

import { getGoogleAccessToken } from "@/lib/google/oauth";

/** Gọi Google REST API với token của chủ doanh nghiệp. Lỗi → ném Error có mô tả ngắn. */
export async function gfetch<T = unknown>(url: string, init: RequestInit & { raw?: boolean } = {}): Promise<T> {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error("Chưa kết nối Google");
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.body && !(init.body instanceof Uint8Array) && typeof init.body === "string" ? { "Content-Type": "application/json" } : {}), ...init.headers },
    signal: init.signal ?? AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Google ${res.status} ${url.replace(/\?.*/, "")}: ${text.slice(0, 300)}`);
  }
  if (init.raw) return res as unknown as T;
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
