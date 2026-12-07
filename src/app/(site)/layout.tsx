import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FloatingContact } from "@/components/layout/floating-contact";
import { getContactSettings } from "@/lib/site-settings";

/** Layout chung cho trang khách: header than nâu, nội dung, footer. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const contact = await getContactSettings();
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
      <FloatingContact hotline={contact.hotline} hotlineTel={contact.hotlineTel} zaloUrl={contact.zaloUrl} messengerUrl={contact.messengerUrl} />
    </>
  );
}
