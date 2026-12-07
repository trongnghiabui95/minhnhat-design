import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/lib/env";

/**
 * robots.txt. Khi chưa ra mắt (NEXT_PUBLIC_ALLOW_INDEXING khác "true") thì chặn toàn bộ,
 * để dữ liệu mẫu không lên Google.
 */
export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/y-tuong-cua-toi"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
