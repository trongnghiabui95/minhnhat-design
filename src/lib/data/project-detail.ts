import "server-only";

import { unstable_cache } from "next/cache";
import { CACHE_TAGS, ISR_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import { matchingProjectIds } from "@/lib/data/projects";
import { PROJECT_CARD_SELECT, toProjectCard, type ProjectCard, type RawProject } from "@/lib/data/home";
import type { Comment, ImageHotspot, Project, ProjectImage } from "@/types/database";

type Client = ReturnType<typeof createPublicClient>;

export type DetailImage = Pick<ProjectImage, "id" | "storage_path" | "alt" | "caption" | "width" | "height" | "kind" | "blurhash"> & {
  hotspots: Pick<ImageHotspot, "id" | "x_percent" | "y_percent" | "label" | "description" | "product_url">[];
};

export type PublicComment = Pick<Comment, "id" | "parent_id" | "author_name" | "content" | "rating" | "is_admin_reply" | "created_at">;

export interface ProjectDetail {
  project: Project;
  categories: { name: string; slug: string; type: string }[];
  images: DetailImage[];
  cover: DetailImage | null;
  similar: ProjectCard[];
  comments: (PublicComment & { replies: PublicComment[] })[];
}

async function load(supabase: Client, slug: string): Promise<ProjectDetail | null> {
  const { data: project } = await supabase.from("projects").select("*").eq("slug", slug).maybeSingle();
  if (!project) return null;

  const [{ data: cats }, { data: imgs }, { data: comments }] = await Promise.all([
    supabase.from("project_categories").select("categories(name, slug, type, sort_order)").eq("project_id", project.id),
    supabase
      .from("project_images")
      .select("id, storage_path, alt, caption, width, height, kind, blurhash, sort_order, image_hotspots(id, x_percent, y_percent, label, description, product_url)")
      .eq("project_id", project.id)
      .order("sort_order"),
    supabase
      .from("comments")
      .select("id, parent_id, author_name, content, rating, is_admin_reply, created_at")
      .eq("project_id", project.id)
      .eq("status", "approved")
      .order("created_at", { ascending: true })
      .limit(500),
  ]);

  const categories = ((cats ?? []) as unknown as { categories: { name: string; slug: string; type: string; sort_order: number } | null }[])
    .map((c) => c.categories)
    .filter((c): c is NonNullable<typeof c> => !!c)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(({ name, slug, type }) => ({ name, slug, type }));

  type RawImg = Omit<DetailImage, "hotspots"> & { image_hotspots: DetailImage["hotspots"] };
  const images = ((imgs ?? []) as unknown as RawImg[]).map(({ image_hotspots, ...i }) => ({
    ...i,
    alt: i.alt || project.title,
    hotspots: image_hotspots ?? [],
  }));
  const cover = images.find((i) => i.id === project.cover_image_id) ?? images[0] ?? null;

  // Dự án tương tự: cùng phong cách hoặc không gian, mới nhất trước
  const catSlugs = categories.filter((c) => c.type === "style" || c.type === "space");
  let similar: ProjectCard[] = [];
  if (catSlugs.length) {
    const styleSlugs = categories.filter((c) => c.type === "style").map((c) => c.slug);
    const simIds = await matchingProjectIds(supabase, { p_styles: styleSlugs.length ? styleSlugs : undefined }).catch(
      () => [] as string[],
    );
    const { data: sim } = await supabase
      .from("projects")
      .select(PROJECT_CARD_SELECT)
      .in("id", simIds.length ? simIds : ["00000000-0000-0000-0000-000000000000"])
      .neq("id", project.id)
      .order("published_at", { ascending: false })
      .limit(4);
    similar = ((sim ?? []) as unknown as RawProject[]).map(toProjectCard);
    if (similar.length < 4) {
      const { data: more } = await supabase
        .from("projects")
        .select(PROJECT_CARD_SELECT)
        .neq("id", project.id)
        .not("id", "in", `(${similar.map((s) => s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`)
        .order("published_at", { ascending: false })
        .limit(4 - similar.length);
      similar = [...similar, ...((more ?? []) as unknown as RawProject[]).map(toProjectCard)];
    }
  }

  // Bình luận dạng cây 2 cấp
  const all = (comments ?? []) as PublicComment[];
  const roots = all.filter((c) => !c.parent_id);
  const tree = roots
    .map((r) => ({ ...r, replies: all.filter((c) => c.parent_id === r.id) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  return { project, categories, images, cover, similar, comments: tree };
}

const cached = unstable_cache(async (slug: string) => load(createPublicClient(), slug), ["project-detail"], {
  tags: [CACHE_TAGS.projects, CACHE_TAGS.comments],
  revalidate: ISR_REVALIDATE_SECONDS,
});

/** Trang chi tiết: khách đọc bản đã đăng (cache); chế độ xem trước đọc cả nháp bằng phiên admin. */
export async function getProjectDetail(slug: string, draft = false): Promise<ProjectDetail | null> {
  if (!isSupabaseConfigured) return null;
  try {
    if (draft) return await load((await createClient()) as unknown as Client, slug);
    return await cached(slug);
  } catch (error) {
    console.error("[project-detail]", error);
    return null;
  }
}

export async function listPublishedSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data } = await createPublicClient().from("projects").select("slug").order("published_at", { ascending: false }).limit(500);
    return (data ?? []).map((d) => d.slug);
  } catch {
    return [];
  }
}

export const getWatermarkEnabled = unstable_cache(
  async () => {
    if (!isSupabaseConfigured) return false;
    const { data } = await createPublicClient().from("site_settings").select("value_json").eq("key", "watermark").maybeSingle();
    return Boolean((data?.value_json as { enabled?: boolean } | null)?.enabled);
  },
  ["watermark-setting"],
  { tags: [CACHE_TAGS.siteSettings], revalidate: ISR_REVALIDATE_SECONDS },
);
