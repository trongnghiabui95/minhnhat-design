import { Phone } from "lucide-react";
import { CtaForm } from "@/components/home/cta-form";
import type { ContactSettings } from "@/lib/site-settings";

/** Khối kêu gọi cuối trang: lời mời + form ngắn. Neo #tu-van (nút "Tư vấn miễn phí" ở hero). */
export function CtaSection({ contact }: { contact: ContactSettings }) {
  return (
    <section id="tu-van" aria-labelledby="cta-title" className="scroll-mt-20 bg-charcoal text-cream">
      <div className="container-site grid gap-12 py-section lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-silver">Tư vấn miễn phí</p>
          <h2 id="cta-title" className="mt-4 text-h2 font-light text-cream">
            Kể cho chúng tôi về ngôi nhà của anh/chị
          </h2>
          <p className="mt-5 leading-relaxed text-silver-light">
            Để lại số điện thoại, kiến trúc sư sẽ gọi lại để lắng nghe nhu cầu, tư vấn phong cách và ngân sách phù hợp.
            Hoàn toàn miễn phí.
          </p>
          <a
            href={`tel:${contact.hotlineTel}`}
            className="mt-8 inline-flex items-center gap-3 text-silver-light transition-colors hover:text-cream"
          >
            <Phone className="size-5" strokeWidth={1.25} aria-hidden />
            <span>
              Hoặc gọi ngay <span className="font-heading text-lg font-normal tracking-wide text-cream">{contact.hotline}</span>
            </span>
          </a>
        </div>
        <div className="relative lg:col-span-6 lg:col-start-7">
          <CtaForm hotline={contact.hotline} hotlineTel={contact.hotlineTel} />
        </div>
      </div>
    </section>
  );
}
