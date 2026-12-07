import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/lib/security/headers";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Chấp nhận cả tên biến không có tiền tố NEXT_PUBLIC_ (SUPABASE_URL, SUPABASE_ANON_KEY)
// để cấu hình trên host không bị lệch tên. Giá trị được nhúng lúc build.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";

const nextConfig: NextConfig = {
  images: {
    // Không dùng dịch vụ tối ưu ảnh của host (tính phí / tốn hạn mức).
    // Ảnh đã có sẵn 3 bản WebP 480/1280/2560px; loader tự viết trỏ thẳng tới từng bản,
    // next/image chỉ sinh srcset/sizes. Xem src/lib/image-loader.ts.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 1280, 2560],
    imageSizes: [240],
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  poweredByHeader: false,
  // Font cho ảnh Open Graph đọc bằng fs: đưa vào gói hàm server
  // (route ảnh OG có hậu tố ngẫu nhiên nên dùng mẫu chung; font chỉ ~130 KB)
  outputFileTracingIncludes: {
    "/**": ["./src/assets/fonts/**"],
    "/admin/huong-dan": ["./docs/HUONG-DAN-ADMIN.md"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(supabaseUrl, process.env.NODE_ENV !== "production"),
      },
      {
        // File tĩnh có hash: cache lâu dài
        source: "/vendor/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
