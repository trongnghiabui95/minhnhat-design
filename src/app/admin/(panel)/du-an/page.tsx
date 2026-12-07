import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { buttonPrimaryClass } from "@/components/admin/form-field";
import { listAdminProjects, listCategories } from "@/lib/data/admin-projects";
import { requirePageRole } from "@/lib/auth";
import { ProjectsTable } from "./projects-table";

export const metadata: Metadata = { title: "Dự án" };

export default async function ProjectsPage() {
  const session = await requirePageRole("editor");
  const [projects, categories] = await Promise.all([listAdminProjects(), listCategories()]);
  return (
    <>
      <PageHeader
        title="Dự án"
        description={`${projects.length} dự án`}
        actions={
          <Link href="/admin/du-an/moi" className={buttonPrimaryClass}>
            <Plus className="size-4" aria-hidden /> Thêm dự án
          </Link>
        }
      />
      <ProjectsTable projects={projects} categories={categories} isAdmin={session.profile.role === "admin"} />
    </>
  );
}
