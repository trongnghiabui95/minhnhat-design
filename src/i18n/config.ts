export const locales = ["vi"] as const; // thêm "en" ở giai đoạn 3
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";
