import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** Layout chung cho trang khách: header than nâu, nội dung, footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:text-charcoal"
      >
        Bỏ qua menu
      </a>
      <SiteHeader />
      <main id="noi-dung" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
