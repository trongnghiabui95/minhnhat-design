import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";
import { requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Người dùng" };

export default async function Page() {
  await requirePageRole("admin");
  return <ComingSoon title="Người dùng" prompt="Prompt 12 – Người dùng" />;
}
