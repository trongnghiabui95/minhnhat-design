import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { decrypt, encrypt } from "@/lib/google/crypto";

/**
 * Kết nối Google bằng OAuth 2.0 của chính chủ doanh nghiệp (Gmail cá nhân dùng được).
 * Quyền tối thiểu: drive.file (chỉ file do website tạo), spreadsheets, gmail.send.
 * Refresh token mã hoá rồi lưu ở bảng google_connection (chỉ service role đọc được).
 */
export const GOOGLE_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/gmail.send",
];

export const redirectUri = () => `${siteUrl}/api/google/callback`;

export function isGoogleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.TOKEN_ENCRYPTION_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function buildAuthUrl(state: string) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

/** Đổi mã xác thực lấy token, lưu refresh token đã mã hoá. */
export async function exchangeCodeAndSave(code: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
  });
  const body = (await res.json()) as { access_token?: string; refresh_token?: string; id_token?: string; scope?: string; error?: string };
  if (!res.ok || !body.refresh_token) throw new Error(body.error ?? "Google không trả refresh token");
  let email: string | null = null;
  if (body.id_token) {
    try {
      email = JSON.parse(Buffer.from(body.id_token.split(".")[1], "base64url").toString()).email ?? null;
    } catch {
      /* bỏ qua */
    }
  }
  cache = { token: body.access_token!, exp: Date.now() + 50 * 60_000 };
  const { error } = await createAdminClient()
    .from("google_connection")
    .upsert({
      id: 1,
      account_email: email,
      refresh_token_enc: encrypt(body.refresh_token),
      scopes: body.scope ?? GOOGLE_SCOPES.join(" "),
      connected_at: new Date().toISOString(),
    });
  if (error) throw error;
  return email;
}

let cache: { token: string; exp: number } | null = null;

/** Access token hợp lệ (tự làm mới), hoặc null nếu chưa kết nối. */
export async function getGoogleAccessToken(): Promise<string | null> {
  if (!isGoogleConfigured()) return null;
  if (cache && cache.exp > Date.now()) return cache.token;
  const { data } = await createAdminClient().from("google_connection").select("refresh_token_enc").eq("id", 1).maybeSingle();
  if (!data?.refresh_token_enc) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: decrypt(data.refresh_token_enc),
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await res.json()) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !body.access_token) throw new Error(`Không làm mới được token Google: ${body.error ?? res.status}`);
  cache = { token: body.access_token, exp: Date.now() + Math.max(60, (body.expires_in ?? 3600) - 300) * 1000 };
  return cache.token;
}

export async function disconnectGoogle() {
  const admin = createAdminClient();
  const { data } = await admin.from("google_connection").select("refresh_token_enc").eq("id", 1).maybeSingle();
  if (data?.refresh_token_enc) {
    // Thu hồi quyền phía Google (lỗi cũng không sao)
    await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(decrypt(data.refresh_token_enc))}`, { method: "POST" }).catch(() => {});
  }
  cache = null;
  await admin.from("google_connection").update({ refresh_token_enc: null, account_email: null, connected_at: null }).eq("id", 1);
}
