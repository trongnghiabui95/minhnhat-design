import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Montserrat } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { allowIndexing, siteUrl, supabaseUrl } from "@/lib/env";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { SentryClient } from "@/components/analytics/sentry-client";
import "./globals.css";

// next/font tự tải và self-host font lúc build (không gọi Google khi chạy).
// Montserrat là font variable: 1 file cho mọi độ đậm (dùng 300–500), ít request hơn.
const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"], // chỉ tải độ đậm thực sự dùng cho nội dung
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
  // Chưa ra mắt: không cho máy tìm kiếm lập chỉ mục (xem NEXT_PUBLIC_ALLOW_INDEXING)
  robots: allowIndexing ? undefined : { index: false, follow: false },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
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
    <html lang={locale} className={`${montserrat.variable} ${beVietnamPro.variable}`} suppressHydrationWarning>
      <head>
        {/* Đánh dấu có JS để hiệu ứng xuất hiện chỉ ẩn nội dung khi chắc chắn sẽ hiện lại */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Kết nối sớm tới nơi chứa ảnh (ảnh mẫu Unsplash, ảnh thật trên Supabase Storage) */}
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        {supabaseUrl && <link rel="preconnect" href={supabaseUrl} crossOrigin="" />}
      </head>
      <body>
        <NextIntlClientProvider>
          {children}
        </NextIntlClientProvider>
        <GoogleAnalytics />
        <SentryClient />
      </body>
    </html>
  );
}
