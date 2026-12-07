import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { listLeads, listProjectOptions, parseLeadFilters } from "@/lib/data/admin-leads";
import { LeadsView } from "./leads-view";

export const metadata: Metadata = { title: "Khách liên hệ" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requirePageRole("editor");
  const sp = await searchParams;
  const filters = parseLeadFilters(sp);
  const view = sp.view === "kanban" ? "kanban" : "list";
  const [leads, projects] = await Promise.all([listLeads(filters), listProjectOptions()]);
  return (
    <>
      <PageHeader title="Khách liên hệ" description={`${leads.length} khách`} />
      <LeadsView leads={leads} projects={projects} filters={filters} view={view} isAdmin={session.profile.role === "admin"} />
    </>
  );
}
