import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth";
import { buildAuthUrl, isGoogleConfigured } from "@/lib/google/oauth";

/** Nút "Kết nối Google Drive" (chỉ admin): chuyển sang màn hình đồng ý của Google. */
export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session || session.profile.role !== "admin") return NextResponse.redirect(new URL("/admin/login", request.url));
  if (!isGoogleConfigured()) return NextResponse.redirect(new URL("/admin/dong-bo?error=config", request.url));
  const state = randomBytes(24).toString("base64url");
  const res = NextResponse.redirect(buildAuthUrl(state));
  res.cookies.set("g_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/api/google" });
  return res;
}
