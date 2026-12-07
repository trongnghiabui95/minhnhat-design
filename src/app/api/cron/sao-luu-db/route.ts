import { NextResponse, type NextRequest } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { ensureStructure, getConnection } from "@/lib/sync/drive-structure";
import { uploadDatabaseDump } from "@/lib/sync/backup";

export const maxDuration = 60;

/** GitHub Actions gửi bản pg_dump (.sql.gz) mỗi đêm → đẩy vào Sao-luu/ trên Drive (giữ 30 bản). */
export async function POST(request: NextRequest) {
  if (!isCronAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const name = request.nextUrl.searchParams.get("name") ?? "";
  if (!/^MINHAT-db-\d{4}-\d{2}-\d{2}\.sql\.gz$/.test(name)) return NextResponse.json({ error: "Tên file không hợp lệ" }, { status: 400 });
  const conn = await getConnection();
  if (!conn) return NextResponse.json({ error: "Chưa kết nối Google" }, { status: 409 });
  const data = new Uint8Array(await request.arrayBuffer());
  if (data.byteLength < 100 || data.byteLength > 50 * 1024 * 1024) return NextResponse.json({ error: "Kích thước file không hợp lệ" }, { status: 400 });
  const file = await uploadDatabaseDump(await ensureStructure(conn), name, data);
  return NextResponse.json({ ok: true, file: file.name });
}
