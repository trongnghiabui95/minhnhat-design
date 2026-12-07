import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Đồng bộ Google Drive" };

export default async function Page() {
  return <ComingSoon title="Đồng bộ Google Drive" prompt="Prompt 16 – Đồng bộ Google Drive" />;
}
