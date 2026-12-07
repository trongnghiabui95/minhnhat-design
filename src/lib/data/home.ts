import "server-only";

import { unstable_cache } from "next/cache";
import { CACHE_TAGS, ISR_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { isSupabaseConfigured } from "@/lib/env";
import { getPublicSettings } from "@/lib/site-settings";
import { createPublicClient } from "@/lib/supabase/server";
import type { ImageKind } from "@/types/database";

// ---------------------------------------------------------------------------
// Kiểu dữ liệu cho trang chủ
// ---------------------------------------------------------------------------

export interface ImageRef {
  storagePath: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface TagRef {
  name: string;
  slug: string;
}

export interface ProjectCard {
  id: string;
  slug: string;
  title: string;
  location: string | null;
  areaM2: number | null;
  cover: ImageRef | null;
  styles: TagRef[];
  viewCount?: number;
  likeCount?: number;
}

export interface StyleCategory {
  name: string;
  slug: string;
  imageUrl: string | null;
}

export interface BeforeAfter {
  projectTitle: string;
  projectSlug: string;
  before: ImageRef;
  after: ImageRef;
}

export interface HeroSettings {
  title: string;
  subtitle: string;
  projectSlug: string | null;
  videoUrl: string | null;
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface Testimonial {
  name: string;
  project: string | null;
  content: string;
  rating: number | null;
}

export interface Partner {
  name: string;
  logoUrl: string;
  url: string | null;
}

export interface HomeData {
  hero: HeroSettings;
  heroProject: ProjectCard | null;
  styles: StyleCategory[];
  featured: ProjectCard[];
  stats: StatItem[];
  process: ProcessStep[];
  beforeAfter: BeforeAfter | null;
  testimonials: Testimonial[];
  partners: Partner[];
}

// ---------------------------------------------------------------------------
// Giá trị mặc định (dùng khi chưa nối Supabase hoặc cài đặt bị thiếu)
// ---------------------------------------------------------------------------

const defaultHero: HeroSettings = {
  title: "Không gian sống mang dấu ấn riêng",
  subtitle: "Thiết kế nội thất, kiến trúc và thi công trọn gói",
  projectSlug: null,
  videoUrl: null,
};

export const defaultProcess: ProcessStep[] = [
  { title: "Tiếp nhận", description: "Lắng nghe nhu cầu, ngân sách và phong cách gia chủ mong muốn." },
  { title: "Khảo sát", description: "Đo đạc hiện trạng, đánh giá kết cấu, hướng nắng, hướng gió." },
  { title: "Concept", description: "Đề xuất ý tưởng, bảng vật liệu và màu sắc chủ đạo." },
  { title: "Phối cảnh 3D", description: "Dựng phối cảnh chân thực từng không gian để gia chủ duyệt." },
  { title: "Hồ sơ kỹ thuật", description: "Bản vẽ thi công chi tiết, dự toán khối lượng và vật tư." },
  { title: "Thi công", description: "Thi công trọn gói, giám sát chất lượng, bàn giao và bảo hành." },
];

// ---------------------------------------------------------------------------
// Đọc an toàn từ JSON của site_settings
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (o: Obj, k: string) => (typeof o[k] === "string" && (o[k] as string).trim() ? (o[k] as string) : null);
const num = (o: Obj, k: string) => (typeof o[k] === "number" && Number.isFinite(o[k]) ? (o[k] as number) : null);

function parseHero(v: unknown): HeroSettings {
  if (!isObj(v)) return defaultHero;
  return {
    title: str(v, "title") ?? defaultHero.title,
    subtitle: str(v, "subtitle") ?? defaultHero.subtitle,
    projectSlug: str(v, "project_slug"),
    videoUrl: str(v, "video_url"),
  };
}

function parseStats(v: unknown): StatItem[] {
  if (!isObj(v)) return [];
  const items: (StatItem | null)[] = [
    num(v, "years_experience") !== null ? { value: num(v, "years_experience")!, suffix: "+", label: "Năm kinh nghiệm" } : null,
    num(v, "projects_completed") !== null ? { value: num(v, "projects_completed")!, suffix: "+", label: "Công trình hoàn thành" } : null,
    num(v, "area_designed_m2") !== null ? { value: num(v, "area_designed_m2")!, suffix: " m²", label: "Diện tích đã thiết kế" } : null,
    num(v, "satisfaction_percent") !== null ? { value: num(v, "satisfaction_percent")!, suffix: "%", label: "Khách hàng hài lòng" } : null,
  ];
  return items.filter((x): x is StatItem => x !== null);
}

function parseProcess(v: unknown): ProcessStep[] {
  if (!Array.isArray(v)) return defaultProcess;
  const steps = v
    .filter(isObj)
    .map((s) => ({ title: str(s, "title") ?? "", description: str(s, "description") ?? "" }))
    .filter((s) => s.title);
  return steps.length ? steps : defaultProcess;
}

function parseTestimonials(v: unknown): Testimonial[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(isObj)
    .map((t) => ({
      name: str(t, "name") ?? "",
      project: str(t, "project"),
      content: str(t, "content") ?? "",
      rating: num(t, "rating"),
    }))
    .filter((t) => t.name && t.content);
}

function parsePartners(v: unknown): Partner[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(isObj)
    .map((p) => ({ name: str(p, "name") ?? "", logoUrl: str(p, "logo_url") ?? "", url: str(p, "url") }))
    .filter((p) => p.name && p.logoUrl);
}

// ---------------------------------------------------------------------------
// Truy vấn Supabase (khách ẩn danh, RLS chỉ trả dữ liệu đã đăng)
// ---------------------------------------------------------------------------

type RawImage = { storage_path: string; alt: string | null; width: number | null; height: number | null };
export type RawProject = {
  id: string;
  slug: string;
  title: string;
  location: string | null;
  area_m2: number | null;
  view_count?: number;
  like_count?: number;
  cover: RawImage | null;
  project_categories: { categories: { name: string; slug: string; type: string } | null }[];
};

export const PROJECT_CARD_SELECT =
  "id, slug, title, location, area_m2, view_count, like_count, cover:project_images!projects_cover_image_fk(storage_path, alt, width, height), project_categories(categories(name, slug, type))";

function toImageRef(img: RawImage | null, fallbackAlt: string): ImageRef | null {
  if (!img) return null;
  return { storagePath: img.storage_path, alt: img.alt || fallbackAlt, width: img.width, height: img.height };
}

export function toProjectCard(p: RawProject): ProjectCard {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    location: p.location,
    areaM2: p.area_m2 === null ? null : Number(p.area_m2),
    cover: toImageRef(p.cover, p.title),
    viewCount: p.view_count,
    likeCount: p.like_count,
    styles: p.project_categories
      .map((pc) => pc.categories)
      .filter((c): c is { name: string; slug: string; type: string } => !!c && c.type === "style")
      .map(({ name, slug }) => ({ name, slug })),
  };
}

async function queryFeatured(): Promise<ProjectCard[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_CARD_SELECT)
    .eq("is_featured", true)
    .order("published_at", { ascending: false })
    .limit(6);
  if (error) throw error;
  return (data as unknown as RawProject[]).map(toProjectCard);
}

async function queryProjectBySlug(slug: string): Promise<ProjectCard | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("projects").select(PROJECT_CARD_SELECT).eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? toProjectCard(data as unknown as RawProject) : null;
}

async function queryStyles(): Promise<StyleCategory[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("name, slug, image_url")
    .eq("type", "style")
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((c) => ({ name: c.name, slug: c.slug, imageUrl: c.image_url }));
}

async function queryBeforeAfter(): Promise<BeforeAfter | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("project_images")
    .select("project_id, storage_path, alt, width, height, kind, sort_order, projects!project_images_project_id_fkey(title, slug, published_at)")
    .in("kind", ["before", "after"])
    .order("sort_order");
  if (error) throw error;
  type Row = RawImage & {
    project_id: string;
    kind: ImageKind;
    projects: { title: string; slug: string; published_at: string | null } | null;
  };
  const rows = (data as unknown as Row[]).filter((r) => r.projects);
  // Chọn dự án mới nhất có đủ cả ảnh "trước" và "sau"
  const byProject = new Map<string, { before?: Row; after?: Row; project: NonNullable<Row["projects"]> }>();
  for (const r of rows) {
    const entry = byProject.get(r.project_id) ?? { project: r.projects! };
    if (r.kind === "before" && !entry.before) entry.before = r;
    if (r.kind === "after" && !entry.after) entry.after = r;
    byProject.set(r.project_id, entry);
  }
  const complete = [...byProject.values()]
    .filter((e) => e.before && e.after)
    .sort((a, b) => (b.project.published_at ?? "").localeCompare(a.project.published_at ?? ""));
  const pick = complete[0];
  if (!pick) return null;
  return {
    projectTitle: pick.project.title,
    projectSlug: pick.project.slug,
    before: toImageRef(pick.before!, `${pick.project.title} – trước cải tạo`)!,
    after: toImageRef(pick.after!, `${pick.project.title} – sau cải tạo`)!,
  };
}

type HomeContent = Pick<HomeData, "featured" | "styles" | "beforeAfter" | "heroProject">;

const getCachedContent = unstable_cache(
  async (heroSlug: string | null): Promise<HomeContent> => {
    const [featured, styles, beforeAfter, heroBySlug] = await Promise.all([
      queryFeatured(),
      queryStyles(),
      queryBeforeAfter(),
      heroSlug ? queryProjectBySlug(heroSlug) : Promise.resolve(null),
    ]);
    return { featured, styles, beforeAfter, heroProject: heroBySlug ?? featured[0] ?? null };
  },
  ["home-content"],
  { tags: [CACHE_TAGS.projects, CACHE_TAGS.categories], revalidate: ISR_REVALIDATE_SECONDS },
);

export async function getHomeData(): Promise<HomeData> {
  const settings = await getPublicSettings();
  const hero = parseHero(settings.home_hero);

  let content: HomeContent = {
    featured: [],
    styles: [],
    beforeAfter: null,
    heroProject: null,
  };
  if (isSupabaseConfigured) {
    try {
      content = await getCachedContent(hero.projectSlug);
    } catch (error) {
      console.error("[home] Không đọc được dữ liệu trang chủ", error);
    }
  }

  return {
    hero,
    heroProject: content.heroProject,
    styles: content.styles,
    featured: content.featured,
    stats: parseStats(settings.stats),
    process: parseProcess(settings.process_steps),
    beforeAfter: content.beforeAfter,
    testimonials: parseTestimonials(settings.testimonials),
    partners: parsePartners(settings.partners),
  };
}
