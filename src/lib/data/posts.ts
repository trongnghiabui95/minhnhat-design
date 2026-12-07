import "server-only";

import { unstable_cache } from "next/cache";
import { ISR_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

export const POSTS_TAG = "posts";

export const listPosts = unstable_cache(
  async (): Promise<Pick<Post, "id" | "title" | "slug" | "excerpt" | "cover_path" | "cover_alt" | "published_at">[]> => {
    if (!isSupabaseConfigured) return [];
    const { data } = await createPublicClient()
      .from("posts")
      .select("id, title, slug, excerpt, cover_path, cover_alt, published_at")
      .order("published_at", { ascending: false })
      .limit(100);
    return data ?? [];
  },
  ["posts-list"],
  { tags: [POSTS_TAG], revalidate: ISR_REVALIDATE_SECONDS },
);

export const getPost = unstable_cache(
  async (slug: string): Promise<Post | null> => {
    if (!isSupabaseConfigured) return null;
    const { data } = await createPublicClient().from("posts").select("*").eq("slug", slug).maybeSingle();
    return data;
  },
  ["post-detail"],
  { tags: [POSTS_TAG], revalidate: ISR_REVALIDATE_SECONDS },
);
