import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

/** Tắt chế độ xem trước. */
export async function GET(request: NextRequest) {
  (await draftMode()).disable();
  const back = request.nextUrl.searchParams.get("back") ?? "/";
  return NextResponse.redirect(new URL(back.startsWith("/") && !back.startsWith("//") ? back : "/", request.url));
}
