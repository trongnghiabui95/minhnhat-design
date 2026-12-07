import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { MapPin, Phone, Mail } from "lucide-react";
import { FacebookIcon, ZaloIcon } from "@/components/brand/social-icons";
import { LogoMark } from "@/components/brand/logo";
import { mainNav } from "@/lib/navigation";
import { getContactSettings, isPlaceholder } from "@/lib/site-settings";

export async function SiteFooter() {
  const [t, tNav, contact] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    getContactSettings(),
  ]);
  const year = new Date().getFullYear();
  const showAddress = !isPlaceholder(contact.address);
  const showEmail = !isPlaceholder(contact.email);

  const headingClass = "font-heading text-xs font-medium tracking-brand text-cream uppercase";
  const linkClass =
    "transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-silver";

  return (
    <footer className="bg-charcoal text-silver-light">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        {/* Thương hiệu */}
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex flex-col items-start gap-5 text-silver" aria-label={tNav("home")}>
            <LogoMark className="h-14" />
            <span className="font-heading text-sm font-normal tracking-brand-wide text-cream">MINHAT DESIGN</span>
          </Link>
          <p className="mt-2 font-heading text-[0.6875rem] font-light tracking-brand text-silver uppercase">
            {contact.tagline}
          </p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-silver">{t("about")}</p>
        </div>

        {/* Khám phá */}
        <div className="lg:col-span-3 lg:col-start-6">
          <h2 className={headingClass}>{t("exploreHeading")}</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {tNav(item.labelKey)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/uoc-tinh-chi-phi" className={linkClass}>
                Ước tính chi phí
              </Link>
            </li>
            <li>
              <Link href="/blog" className={linkClass}>
                Blog
              </Link>
            </li>
            <li>
              <Link href="/y-tuong-cua-toi" className={linkClass}>
                Ý tưởng của tôi
              </Link>
            </li>
          </ul>
        </div>

        {/* Liên hệ (đọc từ site_settings) */}
        <div className="md:col-span-2 lg:col-span-4">
          <h2 className={headingClass}>{t("contactHeading")}</h2>
          <ul className="mt-6 space-y-4 text-sm">
            {showAddress && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
                <span>
                  <span className="sr-only">{t("address")}: </span>
                  {contact.address}
                </span>
              </li>
            )}
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
              <span>
                <span className="text-silver">{t("hotline")}: </span>
                <a href={`tel:${contact.hotlineTel}`} className={`${linkClass} font-medium text-cream`}>
                  {contact.hotline}
                </a>
              </span>
            </li>
            {showEmail && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
              </li>
            )}
          </ul>
          <div className="mt-8 flex gap-3">
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook MINHAT Design"
              className="inline-flex size-11 items-center justify-center rounded-xs border border-silver/40 transition-colors hover:border-cream hover:text-cream focus-visible:outline-2 focus-visible:outline-silver"
            >
              <FacebookIcon className="size-5" />
            </a>
            <a
              href={contact.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Zalo MINHAT Design"
              className="inline-flex size-11 items-center justify-center rounded-xs border border-silver/40 transition-colors hover:border-cream hover:text-cream focus-visible:outline-2 focus-visible:outline-silver"
            >
              <ZaloIcon className="size-6" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-silver/20">
        <div className="container-site flex flex-col gap-3 py-6 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {contact.companyName}. {t("rights")}
          </p>
          <Link href="/chinh-sach-bao-mat" className={linkClass}>
            {t("privacy")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
