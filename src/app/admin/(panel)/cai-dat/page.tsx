import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Trang & Cài đặt" };

export default async function Page() {
  return <ComingSoon title="Trang & Cài đặt" prompt="Prompt 12 – Cài đặt" />;
}
