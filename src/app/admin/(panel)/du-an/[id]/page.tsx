import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/auth";
import { getAdminProject, listCategories } from "@/lib/data/admin-projects";
import { siteUrl } from "@/lib/env";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "Sửa dự án" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const session = await requirePageRole("editor");
  const [detail, categories] = await Promise.all([getAdminProject(id), listCategories()]);
  if (!detail) notFound();
  return <ProjectForm detail={detail} categories={categories} isAdmin={session.profile.role === "admin"} siteUrl={siteUrl} />;
}
