"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { isActivePath, type NavLinkItem } from "@/components/layout/nav-links";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Menu trượt từ phải trên mobile/tablet (dưới 1024px). */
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
  const pathname = usePathname();

  // Đóng menu khi chuyển trang
  useEffect(() => setOpen(false), [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={labels.open}
        className="-mr-2 inline-flex size-11 items-center justify-center text-cream focus-visible:outline-2 focus-visible:outline-silver lg:hidden"
      >
        <Menu className="size-6" strokeWidth={1.25} />
      </SheetTrigger>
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
