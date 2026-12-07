"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useIdeabook } from "@/lib/client/ideabook";

/** Biểu tượng tim trên header: số ý tưởng đã lưu. */
export function IdeabookLink() {
  const { items } = useIdeabook();
  return (
    <Link
      href="/y-tuong-cua-toi"
      aria-label={`Bộ sưu tập ý tưởng (${items.length})`}
      className="relative inline-flex size-10 items-center justify-center text-cream transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-silver"
    >
      <Heart className="size-5" strokeWidth={1.25} aria-hidden />
      {items.length > 0 && (
        <span className="absolute top-1 right-0.5 min-w-4 rounded-full bg-walnut px-1 text-center text-[0.625rem] leading-4 text-cream">{items.length}</span>
      )}
    </Link>
  );
}
