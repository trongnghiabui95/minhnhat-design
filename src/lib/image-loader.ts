/**
 * Loader ảnh tuỳ biến cho next/image (khai báo ở next.config.ts → images.loaderFile).
 *
 * KHÔNG dùng dịch vụ tối ưu ảnh của host (Netlify/Vercel Image CDN tính phí/tốn hạn mức).
 * next/image vẫn tự sinh srcset + sizes, nhưng mỗi cỡ trỏ thẳng tới file WebP có sẵn:
 *
 *   project_images.storage_path = "projects/<project_id>/<image_id>"   (không có đuôi)
 *   Supabase Storage (bucket project-images) có 3 file tạo sẵn khi tải lên (Prompt 10):
 *     <storage_path>-480.webp, <storage_path>-1280.webp, <storage_path>-2560.webp
 *
 * Ảnh mẫu khi seed là URL Unsplash đầy đủ: đổi cỡ bằng tham số ?w=.
 * Đường dẫn bắt đầu bằng "/" (file trong /public) được trả nguyên.
 */

export const IMAGE_WIDTHS = [480, 1280, 2560] as const;
export type ImageWidth = (typeof IMAGE_WIDTHS)[number];
export const STORAGE_BUCKET = "project-images";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Chọn bản có sẵn nhỏ nhất mà vẫn ≥ chiều rộng trình duyệt cần. */
export function pickWidth(width: number): ImageWidth {
  return IMAGE_WIDTHS.find((w) => w >= width) ?? 2560;
}

export function imageUrl(src: string, width: number, quality?: number): string {
  if (src.startsWith("/")) return src;
  const w = pickWidth(width);
  if (/^https?:\/\//.test(src)) {
    const url = new URL(src);
    if (url.hostname === "images.unsplash.com") {
      // Giữ tỉ lệ khung đã cắt (w/h gốc) khi đổi cỡ
      const w0 = Number(url.searchParams.get("w"));
      const h0 = Number(url.searchParams.get("h"));
      url.searchParams.set("w", String(w));
      if (w0 > 0 && h0 > 0) url.searchParams.set("h", String(Math.round((w * h0) / w0)));
      url.searchParams.set("q", String(quality ?? 75));
      url.searchParams.set("fm", "webp");
    }
    return url.toString();
  }
  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${src}-${w}.webp`;
}

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return imageUrl(src, width, quality);
}
