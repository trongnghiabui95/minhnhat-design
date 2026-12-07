import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Lead, LeadStatus } from "@/types/database";
import { LEAD_STATUSES } from "@/lib/labels";

export type AdminLead = Lead & { projects: { title: string; slug: string } | null };

export interface LeadFilters {
  q?: string;
  status?: LeadStatus;
  project?: string;
  from?: string; // YYYY-MM-DD (giờ VN)
  to?: string;
}

export function parseLeadFilters(sp: Record<string, string | undefined>): LeadFilters {
  const date = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
  return {
    q: sp.q?.trim().slice(0, 100) || undefined,
    status: LEAD_STATUSES.includes(sp.status as LeadStatus) ? (sp.status as LeadStatus) : undefined,
    project: sp.project && /^[0-9a-f-]{36}$/i.test(sp.project) ? sp.project : undefined,
    from: date(sp.from),
    to: date(sp.to),
  };
}

export async function listLeads(f: LeadFilters, limit = 2000): Promise<AdminLead[]> {
  const supabase = await createClient();
  let q = supabase.from("leads").select("*, projects(title, slug)").order("created_at", { ascending: false }).limit(limit);
  if (f.status) q = q.eq("status", f.status);
  if (f.project) q = q.eq("project_id", f.project);
  if (f.from) q = q.gte("created_at", new Date(`${f.from}T00:00:00+07:00`).toISOString());
  if (f.to) q = q.lte("created_at", new Date(`${f.to}T23:59:59.999+07:00`).toISOString());
  if (f.q) {
    // Tìm theo tên hoặc số điện thoại (bỏ khoảng trắng trong số)
    const term = f.q.replace(/[%,()]/g, " ");
    const digits = term.replace(/\D/g, "");
    q = digits.length >= 3 ? q.or(`full_name.ilike.%${term}%,phone.ilike.%${digits}%`) : q.ilike("full_name", `%${term}%`);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as AdminLead[];
}

export async function getLead(id: string): Promise<AdminLead | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*, projects(title, slug)").eq("id", id).maybeSingle();
  return (data as unknown as AdminLead) ?? null;
}

export async function listProjectOptions(): Promise<{ id: string; title: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("id, title").order("title");
  return data ?? [];
}
