import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị MINHAT Design" },
  robots: { index: false, follow: false },
};

// Trang admin luôn đọc dữ liệu mới nhất theo phiên đăng nhập
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
