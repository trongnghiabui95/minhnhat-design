"use client";

import imageCompression from "browser-image-compression";
import { encode } from "blurhash";
import { IMAGE_WIDTHS } from "@/lib/image-loader";
import { createClient } from "@/lib/supabase/client";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ACCEPTED = /^image\/(jpeg|png|webp|heic|heif)$/;
const ACCEPTED_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;

export const ACCEPT_ATTR = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED.test(file.type) && !ACCEPTED_EXT.test(file.name)) return "Chỉ nhận ảnh JPG, PNG, WebP hoặc HEIC.";
  if (file.size > MAX_UPLOAD_BYTES) return "Ảnh lớn hơn 15 MB.";
  return null;
}

const isHeic = (f: File) => /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

/** Ảnh HEIC (iPhone) → JPEG để trình duyệt xử lý được. Chỉ tải thư viện khi cần. */
async function toDecodable(file: File): Promise<Blob> {
  if (!isHeic(file)) return file;
  const heic2any = (await import("heic2any")).default;
  const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
  return Array.isArray(out) ? out[0] : out;
}

async function blurhashOf(bitmap: ImageBitmap): Promise<string | null> {
  try {
    const w = 32;
    const h = Math.max(1, Math.round((bitmap.height / bitmap.width) * w));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    return encode(data, w, h, 4, 3);
  } catch {
    return null;
  }
}

export type UploadStage = "convert" | "compress" | "upload" | "save" | "done" | "error";

export interface ProcessedUpload {
  id: string;
  width: number;
  height: number;
  blurhash: string | null;
  originalPath: string | null;
  originalName: string;
}

/**
 * Nén ảnh thành 3 bản WebP (cạnh dài 480 / 1280 / 2560 px), tải lên bucket project-images
 * (projects/<projectId>/<imageId>-<w>.webp) và tải ảnh GỐC vào bucket riêng tư project-originals
 * để hàng đợi chép sang Google Drive.
 */
export async function processAndUpload(
  file: File,
  projectId: string,
  onProgress: (stage: UploadStage, percent: number) => void,
): Promise<ProcessedUpload> {
  const supabase = createClient();
  const id = crypto.randomUUID();

  onProgress("convert", 5);
  const decodable = await toDecodable(file);
  const bitmap = await createImageBitmap(decodable);
  const { width, height } = bitmap;
  const blurhash = await blurhashOf(bitmap);
  bitmap.close();

  const source = decodable instanceof File ? decodable : new File([decodable], file.name, { type: decodable.type });
  const longest = Math.max(width, height);
  const total = IMAGE_WIDTHS.length * 2 + 1;
  let step = 0;
  const tick = (stage: UploadStage) => onProgress(stage, Math.round(10 + (++step / total) * 85));

  for (const w of IMAGE_WIDTHS) {
    const compressed = await imageCompression(source, {
      maxWidthOrHeight: Math.min(w, longest),
      fileType: "image/webp",
      initialQuality: w >= 2560 ? 0.78 : 0.8,
      maxSizeMB: w === 480 ? 0.15 : w === 1280 ? 0.6 : 1.8,
      useWebWorker: true,
      alwaysKeepResolution: true,
    });
    tick("compress");
    const { error } = await supabase.storage
      .from("project-images")
      .upload(`projects/${projectId}/${id}-${w}.webp`, compressed, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
    if (error) throw new Error(`Tải ảnh lên thất bại (${w}px): ${error.message}`);
    tick("upload");
  }

  // Ảnh gốc (giữ nguyên định dạng) cho Google Drive
  const ext = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? "jpg").toLowerCase();
  const originalPath = `${projectId}/${id}.${ext}`;
  const { error: oe } = await supabase.storage
    .from("project-originals")
    .upload(originalPath, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (oe) console.error("[upload] Không lưu được ảnh gốc (vẫn tiếp tục)", oe);
  tick("upload");

  onProgress("save", 97);
  return { id, width, height, blurhash, originalPath: oe ? null : originalPath, originalName: file.name };
}
