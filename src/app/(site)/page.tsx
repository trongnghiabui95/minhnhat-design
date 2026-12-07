import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogoMark } from "@/components/brand/logo";

// Trang chủ tạm thời để kiểm tra layout. Prompt 2 sẽ thay bằng trang chủ đầy đủ.
export default async function HomePage() {
  const [t, tBrand] = await Promise.all([getTranslations("home"), getTranslations("brand")]);
  return (
    <section className="container-site flex flex-col items-center py-section text-center">
      <LogoMark className="h-20 text-charcoal" />
      <h1 className="mt-10 text-display tracking-brand-tight uppercase">{tBrand("name")}</h1>
      <p className="eyebrow mt-4">{tBrand("tagline")}</p>
      <p className="mt-8 max-w-prose text-ink-muted">{t("comingSoon")}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          href="/du-an"
          className="inline-flex h-12 items-center rounded-xs bg-charcoal px-7 font-heading text-xs font-medium tracking-brand-tight text-cream uppercase transition-colors hover:bg-charcoal-700"
        >
          {t("viewProjects")}
        </Link>
        <Link
          href="/lien-he"
          className="inline-flex h-12 items-center rounded-xs border border-charcoal px-7 font-heading text-xs font-medium tracking-brand-tight text-charcoal uppercase transition-colors hover:bg-charcoal hover:text-cream"
        >
          {t("freeConsult")}
        </Link>
      </div>
    </section>
  );
}
