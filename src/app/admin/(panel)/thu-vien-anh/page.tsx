import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Thư viện ảnh" };

export default async function Page() {
  return <ComingSoon title="Thư viện ảnh" prompt="Prompt 10 – Quản lý hình ảnh" />;
}
