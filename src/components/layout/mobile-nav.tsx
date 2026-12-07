"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Menu } from "lucide-react";
import type { NavLinkItem } from "@/components/layout/nav-links";

// Phần menu trượt (Radix Dialog) chỉ tải khi bấm nút lần đầu: trang nhẹ hơn trên di động.
const MobileNavPanel = dynamic(() => import("@/components/layout/mobile-nav-panel"), { ssr: false });

/** Nút menu + menu trượt từ phải trên mobile/tablet (dưới 1024px). */
export function MobileNav({
  items,
  ctaHref,
  labels,
}: {
  items: NavLinkItem[];
  ctaHref: string;
  labels: { cta: string; open: string; close: string; nav: string };
}) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const onOpenChange = useCallback((v: boolean) => setOpen(v), []);

  return (
    <>
      <button
        type="button"
        aria-label={labels.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        // Tải trước khi người dùng sắp bấm
        onPointerEnter={() => setLoaded(true)}
        onFocus={() => setLoaded(true)}
        className="-mr-2 inline-flex size-11 items-center justify-center text-cream focus-visible:outline-2 focus-visible:outline-silver lg:hidden"
      >
        <Menu className="size-6" strokeWidth={1.25} />
      </button>
      {loaded && (
        <MobileNavPanel items={items} ctaHref={ctaHref} labels={labels} open={open} onOpenChange={onOpenChange} />
      )}
    </>
  );
}
