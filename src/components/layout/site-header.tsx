import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { IdeabookLink } from "@/components/layout/ideabook-link";
import { ctaHref, mainNav } from "@/lib/navigation";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const items = mainNav.map((item) => ({ href: item.href, label: t(item.labelKey) }));

  return (
    <header className="sticky top-0 z-40 bg-charcoal text-silver-light">
      <div className="container-site flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link
          href="/"
          aria-label={t("home")}
          className="text-cream transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-silver"
        >
          <Logo markClassName="h-7 lg:h-9" />
        </Link>

        <nav aria-label={t("mainNav")} className="hidden lg:block">
          <NavLinks items={items} />
        </nav>

        <div className="flex items-center gap-2">
          <IdeabookLink />
          <Link
            href={ctaHref}
            className="hidden h-10 items-center whitespace-nowrap rounded-xs border border-silver/60 px-4 xl:px-5 font-heading text-xs font-medium tracking-brand-tight text-cream uppercase transition-colors hover:border-cream hover:bg-cream hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-silver sm:inline-flex"
          >
            {t("cta")}
          </Link>
          <MobileNav
            items={items}
            ctaHref={ctaHref}
            labels={{ cta: t("cta"), open: t("openMenu"), close: t("closeMenu"), nav: t("mainNav") }}
          />
        </div>
      </div>
    </header>
  );
}
