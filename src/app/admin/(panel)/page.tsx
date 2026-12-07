import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Tổng quan" };

export default function DashboardPage() {
  return <ComingSoon title="Tổng quan" prompt="Prompt 8 – Trang tổng quan" />;
}
