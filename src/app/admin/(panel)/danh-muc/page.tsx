import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Danh mục" };

export default async function Page() {
  return <ComingSoon title="Danh mục" prompt="Prompt 12 – Danh mục" />;
}
