import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Bình luận" };

export default async function Page() {
  return <ComingSoon title="Bình luận" prompt="Prompt 11 – Bình luận" />;
}
