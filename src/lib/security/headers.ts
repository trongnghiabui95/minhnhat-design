/**
 * Header bảo mật cho mọi trang (next.config.ts → headers()).
 * CSP liệt kê đúng các nguồn website dùng: Supabase, ảnh mẫu Unsplash, YouTube/Kuula/Matterport (nhúng),
 * Google Maps, Cloudflare Turnstile, Google Analytics, Sentry.
 * Next.js cần 'unsafe-inline' cho script khởi tạo (không dùng nonce để giữ trang tĩnh/ISR).
 */
export function securityHeaders(supabaseUrl: string, isDev: boolean) {
  const sb = supabaseUrl ? new URL(supabaseUrl).origin : "";
  const sbWs = sb.replace(/^http/, "ws");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://www.googletagmanager.com`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${sb} https://images.unsplash.com https://i.ytimg.com https://www.googletagmanager.com https://*.google-analytics.com`,
    "font-src 'self' data:",
    `connect-src 'self' ${sb} ${sbWs} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://challenges.cloudflare.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io`,
    "frame-src https://www.youtube-nocookie.com https://kuula.co https://my.matterport.com https://momento360.com https://panoee.com https://www.google.com https://challenges.cloudflare.com",
    "worker-src 'self' blob:",
    "media-src 'self' blob: " + sb,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
