import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Montserrat } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { siteUrl } from "@/lib/env";
import "./globals.css";

// next/font tự tải và self-host font lúc build (không gọi Google khi chạy).
const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500"],
  variable: "--font-montserrat",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MINHAT Design – Thiết Kế & Thi Công",
    template: "%s | MINHAT Design",
  },
  description:
    "MINHAT Design – thiết kế nội thất, kiến trúc và thi công trọn gói. Xem các dự án nhà phố, căn hộ, biệt thự và nhận tư vấn miễn phí.",
  applicationName: "MINHAT Design",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "MINHAT Design",
  },
};

export const viewport: Viewport = {
  themeColor: "#3D342E",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${montserrat.variable} ${beVietnamPro.variable}`}>
      <body>
        <NextIntlClientProvider>
          {children}
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
