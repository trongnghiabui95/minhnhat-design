import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Khai báo cỡ chữ & khoảng cách tuỳ biến (globals.css @theme) để tailwind-merge
// không nhầm "text-h2" là màu chữ rồi bỏ mất khi gộp với "text-ink".
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "h1", "h2", "h3", "eyebrow"],
      tracking: ["brand", "brand-wide", "brand-tight"],
      spacing: ["section", "gutter"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
