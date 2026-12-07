"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { isActivePath, type NavLinkItem } from "@/components/layout/nav-links";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Nội dung menu trượt (tải khi người dùng mở menu lần đầu). */
export default function MobileNavPanel({
  items,
  ctaHref,
  labels,
  open,
  onOpenChange,
}: {
  items: NavLinkItem[];
  ctaHref: string;
  labels: { cta: string; open: string; close: string; nav: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  // Đóng menu khi chuyển trang (không đóng ở lần mở đầu tiên)
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      onOpenChange(false);
    }
  }, [pathname, onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-l-0 bg-charcoal p-0 text-silver-light sm:max-w-sm"
      >
        <div className="flex h-16 items-center justify-between px-gutter">
          <LogoMark className="h-7 text-silver" />
          <SheetClose
            aria-label={labels.close}
            className="-mr-2 inline-flex size-11 items-center justify-center text-cream focus-visible:outline-2 focus-visible:outline-silver"
          >
            <X className="size-6" strokeWidth={1.25} />
          </SheetClose>
        </div>
        <SheetTitle className="sr-only">{labels.nav}</SheetTitle>
        <SheetDescription className="sr-only">MINHAT Design</SheetDescription>
        <nav aria-label={labels.nav} className="flex flex-1 flex-col px-gutter pt-6">
          <ul className="border-t border-silver/20">
            {items.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-silver/20">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between py-5 font-heading text-sm font-light tracking-brand uppercase transition-colors hover:text-cream",
                      active ? "text-cream" : "text-silver-light",
                    )}
                  >
                    {item.label}
                    {active && <span aria-hidden className="h-px w-6 bg-silver" />}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href={ctaHref}
            className="mt-10 inline-flex h-12 items-center justify-center rounded-xs bg-cream font-heading text-xs font-medium tracking-brand text-charcoal uppercase transition-colors hover:bg-silver-light"
          >
            {labels.cta}
          </Link>
          <p className="mt-auto pb-8 pt-10 font-heading text-[0.625rem] font-light tracking-brand text-silver uppercase">
            Thiết Kế &amp; Thi Công
          </p>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
