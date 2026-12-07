import type { Metadata } from "next";
import { AlertTriangle, CheckCircle2, CloudOff, ExternalLink, FileSpreadsheet, FolderOpen } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isGoogleConfigured } from "@/lib/google/oauth";
import { folderUrl } from "@/lib/google/drive";
import { sheetUrl } from "@/lib/google/sheets";
import { formatDateTime } from "@/lib/dates";
import { getFreeTierUsage, type UsageItem } from "@/lib/usage";
import { SyncButtons } from "./sync-buttons";

export const metadata: Metadata = { title: "Đồng bộ Google Drive" };

const ERRORS: Record<string, string> = {
  config: "Thiếu cấu hình Google trên Netlify (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, TOKEN_ENCRYPTION_KEY, SUPABASE_SERVICE_ROLE_KEY).",
  denied: "Bạn đã không đồng ý cấp quyền cho website.",
  state: "Phiên kết nối hết hạn, vui lòng bấm Kết nối lại.",
  exchange: "Google từ chối kết nối. Thử lại, hoặc kiểm tra Redirect URI trong Google Cloud.",
};

const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1)} MB`;

function UsageBar({ u }: { u: UsageItem }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{u.label}</span>
        <span className="text-ink-muted tabular-nums">
          {mb(u.used)} / {mb(u.limit)} ({u.percent.toFixed(0)}%)
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded bg-secondary" role="progressbar" aria-valuenow={Math.round(u.percent)} aria-valuemin={0} aria-valuemax={100} aria-label={u.label}>
        <div className={u.percent >= 80 ? "h-full bg-destructive" : "h-full bg-charcoal"} style={{ width: `${Math.min(100, u.percent)}%` }} />
      </div>
    </div>
  );
}

export default async function SyncPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requirePageRole("admin");
  const sp = await searchParams;
  const hasKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  let conn: { account_email: string | null; root_folder_id: string | null; spreadsheet_id: string | null; last_sync_at: string | null; last_backup_at: string | null; refresh_token_enc: string | null } | null = null;
  let counts = { pending: 0, failed: 0, done: 0 };
  let failed: { id: number; type: string; attempts: number; last_error: string | null; updated_at: string }[] = [];
  let usage: UsageItem[] = [];
  if (hasKey) {
    const admin = createAdminClient();
    const [c, p, f, d, fl, u] = await Promise.all([
      admin.from("google_connection").select("account_email, root_folder_id, spreadsheet_id, last_sync_at, last_backup_at, refresh_token_enc").eq("id", 1).maybeSingle(),
      admin.from("sync_jobs").select("id", { count: "exact", head: true }).in("status", ["pending", "processing"]),
      admin.from("sync_jobs").select("id", { count: "exact", head: true }).eq("status", "failed"),
      admin.from("sync_jobs").select("id", { count: "exact", head: true }).eq("status", "done"),
      admin.from("sync_jobs").select("id, type, attempts, last_error, updated_at").eq("status", "failed").order("updated_at", { ascending: false }).limit(20),
      getFreeTierUsage().catch(() => []),
    ]);
    conn = c.data;
    counts = { pending: p.count ?? 0, failed: f.count ?? 0, done: d.count ?? 0 };
    failed = fl.data ?? [];
    usage = u;
  }
  const connected = Boolean(conn?.refresh_token_enc);
  const card = "rounded-lg border border-line bg-white p-5";

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Đồng bộ Google Drive"
        description="Website là nơi lưu chính. Drive là bản sao MỘT CHIỀU: Google Sheet để xem dữ liệu bằng Excel, ảnh gốc, bản sao lưu mỗi đêm."
      />
      {sp.ok && (
        <p className="mb-4 flex items-center gap-2 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 className="size-4" /> Đã kết nối Google. Hệ thống đang tạo thư mục và đồng bộ dữ liệu.
        </p>
      )}
      {sp.error && (
        <p className="mb-4 flex items-center gap-2 rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="size-4" /> {ERRORS[sp.error] ?? "Có lỗi khi kết nối."}
        </p>
      )}

      <section className={card} aria-labelledby="conn-title">
        <h2 id="conn-title" className="font-medium text-ink">
          Kết nối
        </h2>
        {!hasKey || !isGoogleConfigured() ? (
          <p className="mt-3 text-sm text-amber-800">
            Chưa cấu hình. Cần thêm trên Netlify: <code>SUPABASE_SERVICE_ROLE_KEY</code>, <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>, <code>TOKEN_ENCRYPTION_KEY</code>, <code>CRON_SECRET</code> (xem README).
          </p>
        ) : connected ? (
          <div className="mt-3 grid gap-2 text-sm">
            <p className="flex items-center gap-2 text-green-800">
              <CheckCircle2 className="size-4" /> Đã kết nối: <strong>{conn?.account_email ?? "tài khoản Google"}</strong>
            </p>
            <p className="text-ink-muted">
              Lần đồng bộ gần nhất: {conn?.last_sync_at ? formatDateTime(conn.last_sync_at) : "chưa có"} · Sao lưu Excel gần nhất:{" "}
              {conn?.last_backup_at ? formatDateTime(conn.last_backup_at) : "chưa có"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {conn?.root_folder_id && (
                <a href={folderUrl(conn.root_folder_id)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 hover:border-charcoal">
                  <FolderOpen className="size-4" /> Mở thư mục trên Drive <ExternalLink className="size-3.5" />
                </a>
              )}
              {conn?.spreadsheet_id && (
                <a href={sheetUrl(conn.spreadsheet_id)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 hover:border-charcoal">
                  <FileSpreadsheet className="size-4" /> Mở Google Sheet <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <CloudOff className="size-4" /> Chưa kết nối. Đăng nhập bằng tài khoản Google của chủ doanh nghiệp (một lần).
            </p>
            <a href="/api/google/ket-noi" className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-charcoal px-4 text-sm text-cream">
              Kết nối Google Drive
            </a>
            <p className="mt-2 text-xs text-ink-muted">Website chỉ xin quyền: tạo/sửa file do chính website tạo trên Drive, Google Sheets, gửi email thông báo bằng Gmail.</p>
          </div>
        )}
      </section>

      <section className={`${card} mt-4`} aria-labelledby="queue-title">
        <h2 id="queue-title" className="font-medium text-ink">
          Hàng đợi đồng bộ
        </h2>
        <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
          {[
            ["Đang chờ", counts.pending],
            ["Thất bại", counts.failed],
            ["Đã xong (7 ngày)", counts.done],
          ].map(([k, v]) => (
            <div key={k} className="rounded-md bg-secondary/60 p-3">
              <dt className="text-xs text-ink-muted">{k}</dt>
              <dd className="mt-1 font-heading text-2xl font-light tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <SyncButtons connected={connected} hasFailed={counts.failed > 0} />
        {failed.length > 0 && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-destructive">Xem chi tiết lỗi ({failed.length})</summary>
            <ul className="mt-2 divide-y divide-line">
              {failed.map((j) => (
                <li key={j.id} className="py-2">
                  <p>
                    <code>{j.type}</code> · {j.attempts} lần · {formatDateTime(j.updated_at)}
                  </p>
                  <p className="mt-1 text-xs break-all text-ink-muted">{j.last_error}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {usage.length > 0 && (
        <section className={`${card} mt-4`} aria-labelledby="usage-title">
          <h2 id="usage-title" className="font-medium text-ink">
            Hạn mức gói miễn phí
          </h2>
          <div className="mt-4 grid gap-4">
            {usage.map((u) => (
              <UsageBar key={u.key} u={u} />
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Vượt 80% sẽ có cảnh báo Telegram mỗi đêm. Băng thông Supabase (5 GB/tháng) xem ở Supabase → Usage. Băng thông Netlify hiện khi có NETLIFY_API_TOKEN.
          </p>
        </section>
      )}
    </div>
  );
}
