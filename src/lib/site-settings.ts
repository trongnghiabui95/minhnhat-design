import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { CACHE_TAGS } from "@/lib/cache-tags";

/** Thông tin liên hệ hiển thị ở header/footer/nút nổi (key "contact" và "company"). */
export interface ContactSettings {
  companyName: string;
  tagline: string;
  address: string;
  email: string;
  hotline: string; // hiển thị: 093 266 27 06
  hotlineTel: string; // dùng cho tel: 0932662706
  zaloUrl: string;
  facebookUrl: string;
  messengerUrl: string;
  workingHours: string;
  mapEmbedUrl: string | null;
}

/** Giá trị mặc định (trùng seed) để trang vẫn hiển thị khi chưa nối Supabase. */
export const defaultContact: ContactSettings = {
  companyName: "MINHAT Design",
  tagline: "Thiết Kế & Thi Công",
  address: "[ĐỊA CHỈ]",
  email: "[EMAIL]",
  hotline: "093 266 27 06",
  hotlineTel: "0932662706",
  zaloUrl: "https://zalo.me/0932662706",
  facebookUrl: "https://www.facebook.com/MINHATdesign",
  messengerUrl: "https://m.me/MINHATdesign",
  workingHours: "Thứ 2 – Thứ 7: 8:00 – 17:30",
  mapEmbedUrl: null,
};


type Row = { key: string; value_json: unknown };

function pickString(obj: unknown, key: string): string | undefined {
  if (obj && typeof obj === "object" && key in obj) {
    const v = (obj as Record<string, unknown>)[key];
    return typeof v === "string" && v.trim() ? v : undefined;
  }
  return undefined;
}

const fetchPublicSettings = unstable_cache(
  async (): Promise<Row[]> => {
    const supabase = createPublicClient();
    // RLS chỉ trả về các key is_public = true
    const { data, error } = await supabase.from("site_settings").select("key, value_json");
    if (error) throw error;
    return data ?? [];
  },
  ["public-site-settings"],
  { tags: [CACHE_TAGS.siteSettings], revalidate: 3600 },
);

/** Đọc toàn bộ site_settings công khai dưới dạng map key → value. */
export async function getPublicSettings(): Promise<Record<string, unknown>> {
  if (!isSupabaseConfigured) return {};
  try {
    const rows = await fetchPublicSettings();
    return Object.fromEntries(rows.map((r) => [r.key, r.value_json]));
  } catch (error) {
    console.error("[site-settings] Không đọc được site_settings, dùng giá trị mặc định", error);
    return {};
  }
}

export async function getContactSettings(): Promise<ContactSettings> {
  const settings = await getPublicSettings();
  const company = settings.company;
  const contact = settings.contact;
  return {
    companyName: pickString(company, "name") ?? defaultContact.companyName,
    tagline: pickString(company, "tagline") ?? defaultContact.tagline,
    address: pickString(company, "address") ?? defaultContact.address,
    email: pickString(company, "email") ?? defaultContact.email,
    hotline: pickString(contact, "hotline") ?? defaultContact.hotline,
    hotlineTel: pickString(contact, "hotline_tel") ?? defaultContact.hotlineTel,
    zaloUrl: pickString(contact, "zalo_url") ?? defaultContact.zaloUrl,
    facebookUrl: pickString(contact, "facebook_url") ?? defaultContact.facebookUrl,
    messengerUrl: pickString(contact, "messenger_url") ?? defaultContact.messengerUrl,
    workingHours: pickString(company, "working_hours") ?? defaultContact.workingHours,
    // Chỉ nhận link nhúng Google Maps
    mapEmbedUrl: (() => {
      const u = pickString(company, "map_embed_url");
      return u && /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(u) ? u : null;
    })(),
  };
}

/** Giá trị còn chờ chủ doanh nghiệp cung cấp, dạng "[...]" — không hiển thị ra ngoài. */
export function isPlaceholder(value: string) {
  return /^\[.*\]$/.test(value.trim());
}

export interface EstimateLevel {
  key: "basic" | "standard" | "premium";
  label: string;
  pricePerM2: number;
}

/** Đơn giá ước tính/m² theo mức hoàn thiện (sửa trong admin → Cài đặt → Đơn giá). */
export async function getEstimatePrices(): Promise<EstimateLevel[]> {
  const s = await getPublicSettings();
  const levels = (s.estimate_prices as { levels?: Record<string, { label?: string; price_per_m2?: number }> } | undefined)?.levels ?? {};
  const def: Record<EstimateLevel["key"], [string, number]> = {
    basic: ["Cơ bản", 4_500_000],
    standard: ["Khá", 6_500_000],
    premium: ["Cao cấp", 9_500_000],
  };
  return (Object.keys(def) as EstimateLevel["key"][]).map((key) => ({
    key,
    label: levels[key]?.label || def[key][0],
    pricePerM2: Number(levels[key]?.price_per_m2) > 0 ? Number(levels[key]!.price_per_m2) : def[key][1],
  }));
}
