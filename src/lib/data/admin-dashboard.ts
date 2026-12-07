import "server-only";

import { createClient } from "@/lib/supabase/server";
import { lastNDays, startOfWeekVn, vnDay } from "@/lib/dates";

export interface DailyPoint {
  day: string; // YYYY-MM-DD
  value: number;
}

export interface DashboardData {
  projects: { published: number; draft: number; archived: number };
  views30: number;
  newLeadsThisWeek: number;
  pendingComments: number;
  viewsSeries: DailyPoint[];
  leadsSeries: DailyPoint[];
  topViewed: { id: string; title: string; slug: string; value: number }[];
  topSaved: { id: string; title: string; slug: string; value: number }[];
  latestLeads: {
    id: string;
    full_name: string;
    phone: string;
    message: string | null;
    status: string;
    created_at: string;
    project: string | null;
  }[];
  pendingCommentList: {
    id: string;
    author_name: string;
    content: string;
    rating: number | null;
    created_at: string;
    project: { title: string; slug: string } | null;
  }[];
  activity: { id: number; action: string; entity: string; entity_id: string | null; created_at: string; user: string | null }[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const days = lastNDays(30);
  const since = days[0];
  const sinceIso = new Date(`${since}T00:00:00+07:00`).toISOString();

  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);

  const [
    published,
    draft,
    archived,
    newLeadsThisWeek,
    pendingComments,
    viewRows,
    leadRows,
    topViewed,
    topSaved,
    latestLeads,
    pendingList,
    activity,
  ] = await Promise.all([
    count(supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "published")),
    count(supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "draft")),
    count(supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "archived")),
    count(supabase.from("leads").select("id", { count: "exact", head: true }).gte("created_at", startOfWeekVn())),
    count(supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending")),
    supabase.from("project_view_stats").select("day, views").gte("day", since).limit(10000),
    supabase.from("leads").select("created_at").gte("created_at", sinceIso).limit(10000),
    supabase.from("projects").select("id, title, slug, view_count").order("view_count", { ascending: false }).limit(5),
    supabase.from("projects").select("id, title, slug, save_count").order("save_count", { ascending: false }).limit(5),
    supabase
      .from("leads")
      .select("id, full_name, phone, message, status, created_at, projects(title)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("comments")
      .select("id, author_name, content, rating, created_at, projects(title, slug)")
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("activity_logs")
      .select("id, action, entity, entity_id, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const viewsByDay = new Map(days.map((d) => [d, 0]));
  for (const r of viewRows.data ?? []) viewsByDay.set(r.day, (viewsByDay.get(r.day) ?? 0) + r.views);
  const leadsByDay = new Map(days.map((d) => [d, 0]));
  for (const r of leadRows.data ?? []) {
    const d = vnDay(r.created_at);
    if (leadsByDay.has(d)) leadsByDay.set(d, leadsByDay.get(d)! + 1);
  }
  const viewsSeries = days.map((day) => ({ day, value: viewsByDay.get(day) ?? 0 }));

  type LeadRow = DashboardData["latestLeads"][number] & { projects: { title: string } | null };
  type CommentRow = Omit<DashboardData["pendingCommentList"][number], "project"> & {
    projects: { title: string; slug: string } | null;
  };
  type ActivityRow = Omit<DashboardData["activity"][number], "user"> & { profiles: { full_name: string | null } | null };

  return {
    projects: { published, draft, archived },
    views30: viewsSeries.reduce((s, p) => s + p.value, 0),
    newLeadsThisWeek,
    pendingComments,
    viewsSeries,
    leadsSeries: days.map((day) => ({ day, value: leadsByDay.get(day) ?? 0 })),
    topViewed: (topViewed.data ?? []).map((p) => ({ id: p.id, title: p.title, slug: p.slug, value: p.view_count })),
    topSaved: (topSaved.data ?? []).map((p) => ({ id: p.id, title: p.title, slug: p.slug, value: p.save_count })),
    latestLeads: ((latestLeads.data ?? []) as unknown as LeadRow[]).map(({ projects, ...l }) => ({
      ...l,
      project: projects?.title ?? null,
    })),
    pendingCommentList: ((pendingList.data ?? []) as unknown as CommentRow[]).map(({ projects, ...c }) => ({
      ...c,
      project: projects,
    })),
    activity: ((activity.data ?? []) as unknown as ActivityRow[]).map(({ profiles, ...a }) => ({
      ...a,
      user: profiles?.full_name ?? null,
    })),
  };
}
