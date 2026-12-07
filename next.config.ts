import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/lib/security/headers";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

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
  poweredByHeader: false,
  // Font cho ảnh Open Graph đọc bằng fs: đưa vào gói hàm server
  // (route ảnh OG có hậu tố ngẫu nhiên nên dùng mẫu chung; font chỉ ~130 KB)
  outputFileTracingIncludes: {
    "/**": ["./src/assets/fonts/**"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NODE_ENV !== "production"),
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
