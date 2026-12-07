import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { imageUrl } from "@/lib/image-loader";

export const OG_SIZE = { width: 1200, height: 630 };

const FONT_DIR = path.join(process.cwd(), "src/assets/fonts");

/** Font Montserrat (có dấu tiếng Việt) cho ảnh Open Graph. */
export async function ogFonts() {
  const load = (f: string) => readFile(path.join(FONT_DIR, f));
  const [l3, e3, v3, l5, e5, v5] = await Promise.all(
    ["latin-300", "latin-ext-300", "vietnamese-300", "latin-500", "latin-ext-500", "vietnamese-500"].map((n) => load(`montserrat-${n}-normal.woff`)),
  );
  return [
    { name: "Montserrat", data: l3, weight: 300 as const, style: "normal" as const },
    { name: "Montserrat", data: e3, weight: 300 as const, style: "normal" as const },
    { name: "Montserrat", data: v3, weight: 300 as const, style: "normal" as const },
    { name: "Montserrat", data: l5, weight: 500 as const, style: "normal" as const },
    { name: "Montserrat", data: e5, weight: 500 as const, style: "normal" as const },
    { name: "Montserrat", data: v5, weight: 500 as const, style: "normal" as const },
  ];
}

/** Ảnh bìa (WebP) → JPEG 1200×630 dạng data URI (thư viện dựng ảnh không đọc được WebP). */
export async function coverDataUri(storagePath: string | null | undefined): Promise<string | null> {
  if (!storagePath) return null;
  try {
    const res = await fetch(imageUrl(storagePath, 1280), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const jpg = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover" })
      .jpeg({ quality: 78 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch (e) {
    console.error("[og] Không tải được ảnh bìa", e);
    return null;
  }
}

/** Chữ lồng MN (vector) cho ảnh OG. */
export function OgLogoMark({ size = 56, color = "#C8C7C3" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={(size * 248) / 240} viewBox="38 30 240 248" fill={color}>
      <polygon points="38,30 70,30 160,104 250,30 278,30 278,52 160,140 38,52" />
      <polygon points="250,30 278,30 278,278 250,278 250,158 263,158 263,144 250,144" />
      <polygon points="38,66 278,250 278,278 244,278 38,104" />
      <rect x="38" y="88" width="28" height="190" />
    </svg>
  );
}
