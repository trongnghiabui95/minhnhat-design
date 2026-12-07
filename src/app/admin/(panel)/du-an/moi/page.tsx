import type { Metadata } from "next";
import { requirePageRole } from "@/lib/auth";
import { listCategories } from "@/lib/data/admin-projects";
import { siteUrl } from "@/lib/env";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "Dự án mới" };

export default async function NewProjectPage() {
  const session = await requirePageRole("editor");
  const categories = await listCategories();
  return <ProjectForm detail={null} categories={categories} isAdmin={session.profile.role === "admin"} siteUrl={siteUrl} />;
}
