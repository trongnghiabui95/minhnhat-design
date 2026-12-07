import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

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
};

export default withNextIntl(nextConfig);
