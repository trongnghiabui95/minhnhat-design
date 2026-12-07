import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "Sửa bài viết" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const s = await requirePageRole("editor");
  const { data } = await (await createClient()).from("posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <PostForm post={data} isAdmin={s.profile.role === "admin"} />;
}
