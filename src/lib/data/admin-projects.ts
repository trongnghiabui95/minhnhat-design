import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Category, ImageHotspot, Project, ProjectImage } from "@/types/database";

export interface AdminProjectRow {
  id: string;
  title: string;
  slug: string;
  status: Project["status"];
  is_featured: boolean;
  view_count: number;
  updated_at: string;
  published_at: string | null;
  cover: string | null;
  categories: { id: string; name: string; type: string }[];
}

export async function listAdminProjects(): Promise<AdminProjectRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, title, slug, status, is_featured, view_count, updated_at, published_at, cover:project_images!projects_cover_image_fk(storage_path), project_categories(categories(id, name, type))",
    )
    .order("updated_at", { ascending: false })
    .limit(2000);
  if (error) throw error;
  type Raw = Omit<AdminProjectRow, "cover" | "categories"> & {
    cover: { storage_path: string } | null;
    project_categories: { categories: { id: string; name: string; type: string } | null }[];
  };
  return (data as unknown as Raw[]).map(({ cover, project_categories, ...p }) => ({
    ...p,
    cover: cover?.storage_path ?? null,
    categories: project_categories.map((pc) => pc.categories).filter((c): c is NonNullable<typeof c> => !!c),
  }));
}

export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("type").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export type ImageWithHotspots = ProjectImage & { image_hotspots: ImageHotspot[] };

export interface AdminProjectDetail {
  project: Project;
  categoryIds: string[];
  images: ImageWithHotspots[];
}

export async function getAdminProject(id: string): Promise<AdminProjectDetail | null> {
  const supabase = await createClient();
  const [{ data: project }, { data: cats }, { data: images }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("project_categories").select("category_id").eq("project_id", id),
    supabase.from("project_images").select("*, image_hotspots(*)").eq("project_id", id).order("sort_order"),
  ]);
  if (!project) return null;
  return {
    project,
    categoryIds: (cats ?? []).map((c) => c.category_id),
    images: (images ?? []) as unknown as ImageWithHotspots[],
  };
}
