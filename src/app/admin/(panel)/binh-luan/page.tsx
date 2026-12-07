import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CommentStatus } from "@/types/database";
import { CommentsManager, type AdminComment } from "./comments-manager";

export const metadata: Metadata = { title: "Bình luận" };

const TABS: CommentStatus[] = ["pending", "approved", "spam"];

export default async function CommentsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requirePageRole("editor");
  const { tab } = await searchParams;
  const status: CommentStatus = TABS.includes(tab as CommentStatus) ? (tab as CommentStatus) : "pending";
  const supabase = await createClient();
  const [{ data }, ...counts] = await Promise.all([
    supabase
      .from("comments")
      .select("id, project_id, parent_id, author_name, author_email, content, rating, status, is_admin_reply, created_at, projects(title, slug)")
      .eq("status", status)
      .order("created_at", { ascending: false })
      .limit(500),
    ...TABS.map((s) => supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", s)),
  ]);
  const comments = (data ?? []) as unknown as AdminComment[];
  return (
    <>
      <PageHeader title="Bình luận" description="Duyệt, trả lời với tư cách kiến trúc sư, đánh dấu spam." />
      <CommentsManager
        status={status}
        comments={comments}
        counts={Object.fromEntries(TABS.map((s, i) => [s, counts[i].count ?? 0])) as Record<CommentStatus, number>}
      />
    </>
  );
}
