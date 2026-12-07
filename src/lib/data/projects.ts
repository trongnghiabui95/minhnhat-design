import "server-only";

import { unstable_cache } from "next/cache";
import { CACHE_TAGS, ISR_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { BUDGET_BUCKETS, PAGE_SIZE, type ProjectFilters } from "@/lib/project-filters";
import { PROJECT_CARD_SELECT, toProjectCard, type ImageRef, type ProjectCard, type RawProject } from "@/lib/data/home";

export interface FacetOption {
  slug: string;
  name: string;
}

export interface ProjectFacets {
  styles: (FacetOption & { imageUrl: string | null; description: string | null })[];
  spaces: FacetOption[];
  buildings: FacetOption[];
  years: number[];
}

function rpcArgs(f: ProjectFilters) {
  const b = BUDGET_BUCKETS.find((x) => x.key === f.budget);
  return {
    p_q: f.q || null,
    p_styles: f.styles.length ? f.styles : null,
    p_space: f.space,
    p_building: f.building,
    p_area_min: f.areaMin,
    p_area_max: f.areaMax,
    p_budget_min: b?.min ?? null,
    p_budget_max: b?.max ?? null,
    p_year: f.year,
  };
}

const ORDER: Record<ProjectFilters["sort"], { column: string; ascending: boolean }> = {
  "moi-nhat": { column: "published_at", ascending: false },
  "xem-nhieu": { column: "view_count", ascending: false },
  "thich-nhieu": { column: "like_count", ascending: false },
};

const cachedSearch = unstable_cache(
  async (key: string, offset: number, limit: number) => {
    const f = JSON.parse(key) as ProjectFilters;
    const supabase = createPublicClient();
    const o = ORDER[f.sort];
    const { data, error, count } = await supabase
      .rpc("search_projects", rpcArgs(f), { count: "exact" })
      .select(PROJECT_CARD_SELECT)
      .order(o.column, { ascending: o.ascending })
      .order("published_at", { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw error;
    return { items: ((data ?? []) as unknown as RawProject[]).map(toProjectCard), total: count ?? 0 };
  },
  ["search-projects"],
  { tags: [CACHE_TAGS.projects], revalidate: ISR_REVALIDATE_SECONDS },
);

/** Danh sách dự án theo bộ lọc (khách: RLS chỉ trả dự án đã đăng). */
export async function searchProjects(
  f: ProjectFilters,
  offset = 0,
  limit = PAGE_SIZE,
): Promise<{ items: ProjectCard[]; total: number }> {
  if (!isSupabaseConfigured) return { items: [], total: 0 };
  try {
    return await cachedSearch(JSON.stringify({ ...f, view: "luoi" }), offset, limit);
  } catch (error) {
    console.error("[projects] Không tìm được dự án", error);
    return { items: [], total: 0 };
  }
}

export interface MasonryImage extends ImageRef {
  id: string;
  caption: string | null;
  project: { slug: string; title: string };
}

const cachedImages = unstable_cache(
  async (key: string, offset: number, limit: number) => {
    const f = JSON.parse(key) as ProjectFilters;
    const supabase = createPublicClient();
    const { data: ids, error: e1 } = await supabase
      .rpc("search_projects", rpcArgs(f))
      .select("id")
      .order(ORDER[f.sort].column, { ascending: false })
      .limit(200);
    if (e1) throw e1;
    const projectIds = (ids ?? []).map((r) => (r as { id: string }).id);
    if (!projectIds.length) return { items: [] as MasonryImage[], total: 0 };
    const { data, error, count } = await supabase
      .from("project_images")
      .select("id, storage_path, alt, caption, width, height, projects!project_images_project_id_fkey(slug, title)", {
        count: "exact",
      })
      .in("project_id", projectIds)
      .eq("kind", "gallery")
      .order("created_at", { ascending: false })
      .order("sort_order")
      .range(offset, offset + limit - 1);
    if (error) throw error;
    type Row = {
      id: string;
      storage_path: string;
      alt: string | null;
      caption: string | null;
      width: number | null;
      height: number | null;
      projects: { slug: string; title: string } | null;
    };
    const items = ((data ?? []) as unknown as Row[])
      .filter((r) => r.projects)
      .map((r) => ({
        id: r.id,
        storagePath: r.storage_path,
        alt: r.alt || r.projects!.title,
        width: r.width,
        height: r.height,
        caption: r.caption,
        project: r.projects!,
      }));
    return { items, total: count ?? 0 };
  },
  ["search-project-images"],
  { tags: [CACHE_TAGS.projects], revalidate: ISR_REVALIDATE_SECONDS },
);

/** Chế độ xem "từng ảnh" (masonry kiểu Pinterest) theo cùng bộ lọc. */
export async function searchProjectImages(f: ProjectFilters, offset = 0, limit = PAGE_SIZE) {
  if (!isSupabaseConfigured) return { items: [] as MasonryImage[], total: 0 };
  try {
    return await cachedImages(JSON.stringify({ ...f, view: "anh" }), offset, limit);
  } catch (error) {
    console.error("[projects] Không tải được ảnh", error);
    return { items: [] as MasonryImage[], total: 0 };
  }
}

const cachedFacets = unstable_cache(
  async (): Promise<ProjectFacets> => {
    const supabase = createPublicClient();
    const [{ data: cats }, { data: years }] = await Promise.all([
      supabase.from("categories").select("name, slug, type, image_url, description").order("sort_order"),
      supabase.from("projects").select("year").not("year", "is", null),
    ]);
    const c = cats ?? [];
    return {
      styles: c
        .filter((x) => x.type === "style")
        .map((x) => ({ slug: x.slug, name: x.name, imageUrl: x.image_url, description: x.description })),
      spaces: c.filter((x) => x.type === "space").map((x) => ({ slug: x.slug, name: x.name })),
      buildings: c.filter((x) => x.type === "building").map((x) => ({ slug: x.slug, name: x.name })),
      years: [...new Set((years ?? []).map((y) => y.year as number))].sort((a, b) => b - a),
    };
  },
  ["project-facets"],
  { tags: [CACHE_TAGS.projects, CACHE_TAGS.categories], revalidate: ISR_REVALIDATE_SECONDS },
);

export async function getProjectFacets(): Promise<ProjectFacets> {
  const empty = { styles: [], spaces: [], buildings: [], years: [] };
  if (!isSupabaseConfigured) return empty;
  try {
    const facets = await cachedFacets();
    // Loại công trình mặc định khi chưa có danh mục "building"
    if (!facets.buildings.length) {
      facets.buildings = [
        { slug: "can-ho-chung-cu", name: "Căn hộ chung cư" },
        { slug: "nha-pho", name: "Nhà phố" },
        { slug: "biet-thu", name: "Biệt thự" },
      ];
    }
    return facets;
  } catch (error) {
    console.error("[projects] Không tải được bộ lọc", error);
    return empty;
  }
}
