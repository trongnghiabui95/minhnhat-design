import Image from "next/image";
import type { Partner, Testimonial } from "@/lib/data/home";
import { SectionHeading } from "@/components/home/section-heading";
import { Testimonials } from "@/components/home/testimonials";

/** Cảm nhận khách hàng (carousel) + logo đối tác (ẩn khi chưa có). */
export function TestimonialsSection({ testimonials, partners }: { testimonials: Testimonial[]; partners: Partner[] }) {
  if (!testimonials.length && !partners.length) return null;
  return (
    <section aria-labelledby="testimonials-title" className="border-t border-line py-section">
      <div className="container-site">
        <SectionHeading id="testimonials-title" eyebrow="Khách hàng nói gì" title="Niềm tin của gia chủ" align="center" />
        {testimonials.length > 0 && (
          <div className="mt-12 lg:mt-16">
            <Testimonials items={testimonials} />
          </div>
        )}
        {partners.length > 0 && (
          <div className="mt-20 border-t border-line pt-12">
            <p className="eyebrow text-center">Đối tác vật liệu & thiết bị</p>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
              {partners.map((p) => {
                const logo = (
                  <Image
                    src={p.logoUrl}
                    alt={p.name}
                    width={140}
                    height={48}
                    className="h-10 w-auto object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
                  />
                );
                return (
                  <li key={p.name}>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer">
                        {logo}
                      </a>
                    ) : (
                      logo
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
