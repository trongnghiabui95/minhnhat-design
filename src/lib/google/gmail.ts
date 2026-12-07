import "server-only";

/**
 * Gửi email bằng Gmail API qua tài khoản Google của chủ (OAuth, quyền gmail.send).
 * Kết nối Google làm ở Prompt 16 (/admin/dong-bo). Trước khi kết nối: bỏ qua email.
 */
import { getGoogleAccessToken } from "@/lib/google/oauth";

export async function isGmailConnected(): Promise<boolean> {
  try {
    return Boolean(await getGoogleAccessToken());
  } catch {
    return false;
  }
}

function encodeHeader(s: string) {
  return /[^\x20-\x7e]/.test(s) ? `=?UTF-8?B?${Buffer.from(s, "utf8").toString("base64")}?=` : s;
}

export async function sendGmail({ to, subject, html }: { to: string[]; subject: string; html: string }) {
  const token = await getGoogleAccessToken();
  if (!token) throw new Error("Chưa kết nối Google");
  const mime = [
    `To: ${to.join(", ")}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(html, "utf8").toString("base64"),
  ].join("\r\n");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: Buffer.from(mime).toString("base64url") }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Gmail ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
