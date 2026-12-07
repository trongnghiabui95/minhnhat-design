import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { MediaLibrary, type LibraryImage } from "./media-library";

export const metadata: Metadata = { title: "Thư viện ảnh" };

const FREE_STORAGE_BYTES = 1024 ** 3; // Supabase Free: 1 GB

export default async function MediaLibraryPage() {
  await requirePageRole("editor");
  const supabase = await createClient();
  const [{ data: images }, { data: usage }, { data: orphans }] = await Promise.all([
    supabase
      .from("project_images")
      .select("id, storage_path, alt, caption, kind, width, height, created_at, project_id, projects!project_images_project_id_fkey(title)")
      .order("created_at", { ascending: false })
      .limit(5000),
    supabase.rpc("storage_usage"),
    supabase.rpc("orphan_storage_objects"),
  ]);

  const rows = ((images ?? []) as unknown as (Omit<LibraryImage, "project"> & { projects: { title: string } | null })[]).map(
    ({ projects, ...i }) => ({ ...i, project: projects?.title ?? "—" }),
  );
  const used = (usage ?? []).reduce((s, u) => s + Number(u.bytes), 0);
  const pct = Math.min(100, (used / FREE_STORAGE_BYTES) * 100);

  return (
    <>
      <PageHeader title="Thư viện ảnh" description={`${rows.length} ảnh`} />
      <section className="mb-5 rounded-lg border border-line bg-white p-5" aria-label="Dung lượng lưu trữ">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium text-ink">Dung lượng Storage đã dùng</span>
          <span className="text-ink-muted tabular-nums">
            {(used / 1024 / 1024).toFixed(1)} MB / 1.024 MB (gói Free)
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded bg-secondary" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Dung lượng đã dùng">
          <div className={pct >= 80 ? "h-full bg-destructive" : "h-full bg-charcoal"} style={{ width: `${pct}%` }} />
        </div>
        {pct >= 80 && <p className="mt-2 text-sm text-destructive">Sắp hết dung lượng miễn phí: xoá ảnh không dùng hoặc cân nhắc nâng gói.</p>}
        <p className="mt-2 text-xs text-ink-muted">
          Gồm ảnh WebP hiển thị trên web và ảnh gốc đang chờ chép sang Google Drive.
        </p>
      </section>
      <MediaLibrary images={rows} orphans={orphans ?? []} />
    </>
  );
}
