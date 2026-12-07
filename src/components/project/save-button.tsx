"use client";

import { Heart } from "lucide-react";
import { useIdeabook, type IdeaItem } from "@/lib/client/ideabook";
import { cn } from "@/lib/utils";

/** Nút tim: lưu dự án / ảnh vào Bộ sưu tập ý tưởng (/y-tuong-cua-toi). */
export function SaveButton({
  item,
  className,
  variant = "overlay",
  label,
}: {
  item: Omit<IdeaItem, "savedAt">;
  className?: string;
  variant?: "overlay" | "plain";
  label?: boolean;
}) {
  const { has, toggle } = useIdeabook();
  const saved = has(item.type, item.id);
  const text = saved ? "Đã lưu" : "Lưu";
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Bỏ lưu ${item.title}` : `Lưu ${item.title} vào bộ sưu tập ý tưởng`}
      title={saved ? "Bỏ khỏi bộ sưu tập ý tưởng" : "Lưu vào bộ sưu tập ý tưởng"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 transition-colors",
        variant === "overlay"
          ? "size-10 rounded-full bg-white/90 text-charcoal shadow-sm backdrop-blur hover:bg-white"
          : "h-10 rounded-xs border border-line px-3 text-sm text-ink hover:border-charcoal",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", saved && "fill-walnut text-walnut-ink")} strokeWidth={1.5} aria-hidden />
      {label && <span className="hidden sm:inline">{text}</span>}
    </button>
  );
}
