import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { services } from "@/content/pages";
import { getEstimatePrices } from "@/lib/site-settings";
import { formatNumber } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Dịch vụ thiết kế & thi công",
  description: "Thiết kế nội thất, thiết kế kiến trúc, thi công trọn gói và bảng giá tham khảo của MINHAT Design.",
  alternates: { canonical: "/dich-vu" },
};

export default async function ServicesPage() {
  const levels = await getEstimatePrices();
  return (
    <>
      <header className="container-site py-12 sm:py-16">
        <p className="eyebrow">Dịch vụ</p>
        <h1 className="mt-3 text-h1 font-light">Từ ý tưởng đến ngày dọn vào ở</h1>
      </header>
      <section className="container-site grid gap-6 lg:grid-cols-3" aria-label="Các dịch vụ">
        {services.map((s) => (
          <article key={s.slug} id={s.slug} className="flex scroll-mt-24 flex-col border border-line bg-white p-7">
            <h2 className="font-heading text-h3 font-normal tracking-brand-tight uppercase">{s.title}</h2>
            <p className="mt-4 leading-relaxed text-ink-muted">{s.text}</p>
            <ul className="mt-6 grid gap-2.5 text-sm">
              {s.items.map((it) => (
                <li key={it} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-walnut-ink" aria-hidden />
                  {it}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="container-site py-section" aria-labelledby="price-title">
        <h2 id="price-title" className="text-h2 font-light">
          Bảng giá tham khảo thi công trọn gói
        </h2>
        <p className="mt-3 max-w-2xl text-ink-muted">Đơn giá theo m² sàn, tuỳ mức hoàn thiện. Giá thực tế phụ thuộc hiện trạng và hạng mục cụ thể.</p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full max-w-2xl text-left">
            <thead className="border-b border-charcoal text-sm">
              <tr>
                <th scope="col" className="py-3 font-medium">
                  Mức hoàn thiện
                </th>
                <th scope="col" className="py-3 text-right font-medium">
                  Đơn giá tham khảo
                </th>
              </tr>
            </thead>
            <tbody>
              {levels.map((l) => (
                <tr key={l.key} className="border-b border-line">
                  <td className="py-4">{l.label}</td>
                  <td className="py-4 text-right tabular-nums">từ {formatNumber(l.pricePerM2)} đ/m²</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/uoc-tinh-chi-phi" className="inline-flex h-12 items-center rounded-xs border border-charcoal px-7 font-heading text-xs tracking-brand-tight uppercase">
            Ước tính chi phí
          </Link>
          <Link href="/lien-he" className="inline-flex h-12 items-center rounded-xs bg-charcoal px-7 font-heading text-xs tracking-brand-tight text-cream uppercase">
            Nhận báo giá chi tiết
          </Link>
        </div>
      </section>
    </>
  );
}
