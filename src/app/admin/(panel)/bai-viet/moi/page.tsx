import type { Metadata } from "next";
import { requirePageRole } from "@/lib/auth";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "Bài viết mới" };

export default async function NewPostPage() {
  const s = await requirePageRole("editor");
  return <PostForm post={null} isAdmin={s.profile.role === "admin"} />;
}
