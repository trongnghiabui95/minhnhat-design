import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="noi-dung" className="container-site flex min-h-[60vh] flex-col items-center justify-center py-section text-center">
        <LogoMark className="h-16 text-silver" />
        <p className="mt-8 font-heading text-display font-light tracking-brand-tight text-charcoal">404</p>
        <h1 className="mt-2 font-heading text-h3 font-light">Không tìm thấy trang này</h1>
        <p className="mt-3 max-w-md text-ink-muted">Có thể đường dẫn đã thay đổi hoặc dự án đã được lưu trữ. Mời bạn xem các dự án khác.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/du-an" className="inline-flex h-12 items-center rounded-xs bg-charcoal px-7 font-heading text-xs tracking-brand-tight text-cream uppercase">
            Xem dự án
          </Link>
          <Link href="/" className="inline-flex h-12 items-center rounded-xs border border-charcoal px-7 font-heading text-xs tracking-brand-tight uppercase">
            Về trang chủ
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
