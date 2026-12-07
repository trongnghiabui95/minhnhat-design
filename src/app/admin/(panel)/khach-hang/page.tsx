import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Khách liên hệ" };

export default async function Page() {
  return <ComingSoon title="Khách liên hệ" prompt="Prompt 11 – Khách đăng ký tư vấn" />;
}
