import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Dự án" };

export default async function Page() {
  return <ComingSoon title="Dự án" prompt="Prompt 9 – Quản lý dự án" />;
}
