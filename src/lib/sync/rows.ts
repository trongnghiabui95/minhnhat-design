import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { formatDateTime } from "@/lib/dates";
import { LEAD_STATUS_LABEL, COMMENT_STATUS_LABEL, PROJECT_STATUS_LABEL } from "@/lib/labels";
import { fileUrl, folderUrl } from "@/lib/google/drive";
import type { LeadStatus, CommentStatus, ProjectStatus } from "@/types/database";

/** Dựng dòng Sheet cho từng loại dữ liệu (đọc bằng service role: mọi trạng thái). */
type Cell = string | number | boolean | null;
const admin = () => createAdminClient();
const KIND_LABEL: Record<string, string> = { gallery: "thu vien", before: "truoc", after: "sau", floorplan: "mat bang" };
const TYPE_LABEL: Record<string, string> = { style: "phong cach", space: "khong gian", building: "cong trinh" };
const dt = (v: string | null) => (v ? formatDateTime(v) : "");

export async function projectRow(id: string, folders: Record<string, { folder_id: string }>): Promise<Cell[] | null> {
  const { data: p } = await admin().from("projects").select("*, project_categories(categories(name, type))").eq("id", id).maybeSingle();
  if (!p) return null;
  const cats = ((p as unknown as { project_categories: { categories: { name: string; type: string } | null }[] }).project_categories ?? [])
    .map((x) => x.categories)
    .filter(Boolean) as { name: string; type: string }[];
  const names = (t: string) => cats.filter((c) => c.type === t).map((c) => c.name).join(", ");
  const folder = folders[p.id]?.folder_id;
  return [
    p.id,
    p.title,
    p.slug,
    names("style"),
    names("space"),
    p.building_type ?? names("building"),
    p.location,
    p.area_m2 === null ? null : Number(p.area_m2),
    p.year,
    p.budget_range,
    p.summary,
    p.materials.join(", "),
    p.color_palette.join(", "),
    PROJECT_STATUS_LABEL[p.status as ProjectStatus],
    p.is_featured ? "co" : "",
    p.view_count,
    p.like_count,
    `${siteUrl}/du-an/${p.slug}`,
    folder ? folderUrl(folder) : "",
    dt(p.created_at),
    dt(p.updated_at),
  ];
}

export function imageFileName(sortOrder: number, alt: string | null, ext: string) {
  const base = (alt ?? "anh")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "anh";
  return `${String(sortOrder).padStart(2, "0")}-${base}.${ext}`;
}

export async function imageRow(id: string, fileName: string | null): Promise<Cell[] | null> {
  const { data: i } = await admin().from("project_images").select("*, projects!project_images_project_id_fkey(title)").eq("id", id).maybeSingle();
  if (!i) return null;
  const title = (i as unknown as { projects: { title: string } | null }).projects?.title ?? "";
  return [i.id, title, fileName ?? i.original_name ?? "", KIND_LABEL[i.kind] ?? i.kind, i.caption ?? i.alt, i.sort_order, i.drive_file_id ? fileUrl(i.drive_file_id) : ""];
}

export async function leadRow(id: string): Promise<Cell[] | null> {
  const { data: l } = await admin().from("leads").select("*, projects(title)").eq("id", id).maybeSingle();
  if (!l) return null;
  const project = (l as unknown as { projects: { title: string } | null }).projects?.title ?? "";
  return [
    l.id,
    dt(l.created_at),
    l.full_name,
    l.phone,
    l.email,
    l.message,
    l.area_m2 === null ? null : Number(l.area_m2),
    l.budget_range,
    project,
    LEAD_STATUS_LABEL[l.status as LeadStatus],
    l.note,
  ];
}

export async function commentRow(id: string): Promise<Cell[] | null> {
  const { data: c } = await admin().from("comments").select("*, projects(title)").eq("id", id).maybeSingle();
  if (!c) return null;
  const project = (c as unknown as { projects: { title: string } | null }).projects?.title ?? "";
  return [c.id, dt(c.created_at), project, c.is_admin_reply ? `${c.author_name} (Kiến trúc sư)` : c.author_name, c.content, c.rating, COMMENT_STATUS_LABEL[c.status as CommentStatus]];
}

export async function categoryRow(id: string): Promise<Cell[] | null> {
  const { data: c } = await admin().from("categories").select("*").eq("id", id).maybeSingle();
  if (!c) return null;
  return [c.id, TYPE_LABEL[c.type] ?? c.type, c.name, c.slug, c.sort_order, c.description];
}

export async function settingRow(key: string): Promise<Cell[] | null> {
  const { data } = await admin().from("site_settings").select("key, value_json").eq("key", key).maybeSingle();
  if (!data) return null;
  return [data.key, JSON.stringify(data.value_json)];
}

/** Người dùng: KHÔNG ghi mật khẩu hay token. */
export async function userRow(id: string): Promise<Cell[] | null> {
  const a = admin();
  const [{ data: p }, { data: u }] = await Promise.all([a.from("profiles").select("*").eq("id", id).maybeSingle(), a.auth.admin.getUserById(id)]);
  if (!p) return null;
  const user = u?.user;
  const banned = (user as { banned_until?: string | null } | undefined)?.banned_until;
  const status = banned && new Date(banned) > new Date() ? "da khoa" : user?.email_confirmed_at ? "hoat dong" : "da moi";
  return [p.id, p.full_name, user?.email ?? "", p.role === "admin" ? "quan tri" : "bien tap", status, dt(p.created_at)];
}

/** Toàn bộ dòng của một tab (dùng khi đồng bộ lại toàn bộ và xuất Excel). */
export async function allRows(tab: "projects" | "images" | "leads" | "comments" | "categories" | "settings" | "users", folders: Record<string, { folder_id: string }> = {}): Promise<Cell[][]> {
  const a = admin();
  const ids = async (table: "projects" | "project_images" | "leads" | "comments" | "categories" | "profiles", order: string) =>
    ((await a.from(table).select("id").order(order).limit(10000)).data ?? []).map((r) => (r as { id: string }).id);
  const collect = async (list: string[], fn: (id: string) => Promise<Cell[] | null>) => {
    const out: Cell[][] = [];
    for (let i = 0; i < list.length; i += 10) {
      const chunk = await Promise.all(list.slice(i, i + 10).map(fn));
      out.push(...(chunk.filter(Boolean) as Cell[][]));
    }
    return out;
  };
  switch (tab) {
    case "projects":
      return collect(await ids("projects", "created_at"), (id) => projectRow(id, folders));
    case "images":
      return collect(await ids("project_images", "created_at"), (id) => imageRow(id, null));
    case "leads":
      return collect(await ids("leads", "created_at"), leadRow);
    case "comments":
      return collect(await ids("comments", "created_at"), commentRow);
    case "categories":
      return collect(await ids("categories", "sort_order"), categoryRow);
    case "users":
      return collect(await ids("profiles", "created_at"), userRow);
    case "settings": {
      const { data } = await a.from("site_settings").select("key, value_json").order("key");
      return (data ?? []).map((s) => [s.key, JSON.stringify(s.value_json)]);
    }
  }
}
