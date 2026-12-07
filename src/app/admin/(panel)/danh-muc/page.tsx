import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CategoriesManager } from "./categories-manager";

export const metadata: Metadata = { title: "Danh mục" };

export default async function CategoriesPage() {
  const session = await requirePageRole("editor");
  const supabase = await createClient();
  const [{ data: categories }, { data: links }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("project_categories").select("category_id"),
  ]);
  const usage: Record<string, number> = {};
  for (const l of links ?? []) usage[l.category_id] = (usage[l.category_id] ?? 0) + 1;
  return (
    <>
      <PageHeader title="Danh mục" description="Phong cách, không gian và loại công trình dùng để lọc dự án." />
      <CategoriesManager categories={categories ?? []} usage={usage} isAdmin={session.profile.role === "admin"} />
    </>
  );
}
