import "server-only";

import { headers } from "next/headers";

/** IP của khách (Netlify gắn x-nf-client-connection-ip; dự phòng x-forwarded-for). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-nf-client-connection-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}
