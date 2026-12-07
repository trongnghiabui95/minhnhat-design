import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { buttonPrimaryClass } from "@/components/admin/form-field";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STATUS_LABEL } from "@/lib/labels";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Bài viết" };

export default async function PostsPage() {
  await requirePageRole("editor");
  const supabase = await createClient();
  const { data: posts } = await supabase.from("posts").select("id, title, slug, status, cover_path, updated_at").order("updated_at", { ascending: false });
  return (
    <>
      <PageHeader
        title="Bài viết (blog)"
        description="Bài viết cảm hứng giúp website được tìm thấy trên Google."
        actions={
          <Link href="/admin/bai-viet/moi" className={buttonPrimaryClass}>
            <Plus className="size-4" /> Viết bài mới
          </Link>
        }
      />
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {(posts ?? []).length === 0 && <li className="px-4 py-12 text-center text-sm text-ink-muted">Chưa có bài viết.</li>}
        {(posts ?? []).map((p) => (
          <li key={p.id} className="flex items-center gap-4 px-4 py-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded bg-secondary">
              {p.cover_path && <Image src={p.cover_path} alt="" fill sizes="56px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <Link href={`/admin/bai-viet/${p.id}`} className="font-medium text-ink hover:underline">
                {p.title}
              </Link>
              <span className="block text-xs text-ink-muted">
                /blog/{p.slug} · {PROJECT_STATUS_LABEL[p.status]} · sửa {formatDateTime(p.updated_at)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
