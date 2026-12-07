import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

export const revalidate = 3600;

/** sitemap.xml động: trang tĩnh, dự án, phong cách, bài viết. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1, lastModified: now },
    { url: `${siteUrl}/du-an`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${siteUrl}/phong-cach`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/dich-vu`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/ve-chung-toi`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}/lien-he`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${siteUrl}/uoc-tinh-chi-phi`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/chinh-sach-bao-mat`, changeFrequency: "yearly", priority: 0.2 },
  ];
  if (!isSupabaseConfigured) return staticPages;
  const supabase = createPublicClient();
  const [{ data: projects }, { data: styles }, { data: posts }] = await Promise.all([
    supabase.from("projects").select("slug, updated_at").order("published_at", { ascending: false }).limit(5000),
    supabase.from("categories").select("slug").eq("type", "style"),
    supabase.from("posts").select("slug, updated_at").order("published_at", { ascending: false }).limit(5000),
  ]);
  return [
    ...staticPages,
    ...(projects ?? []).map((p) => ({ url: `${siteUrl}/du-an/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(styles ?? []).map((s) => ({ url: `${siteUrl}/phong-cach/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...(posts ?? []).map((p) => ({ url: `${siteUrl}/blog/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
