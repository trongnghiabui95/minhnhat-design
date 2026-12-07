import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { about } from "@/content/pages";
import { defaultProcess } from "@/lib/data/home";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "MINHAT Design – thiết kế nội thất, kiến trúc và thi công trọn gói. Câu chuyện, cách làm việc và đội ngũ.",
  alternates: { canonical: "/ve-chung-toi" },
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-charcoal text-cream">
        <div className="container-site grid gap-10 py-section lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-silver">Về chúng tôi</p>
            <h1 className="mt-4 text-h1 font-light">Thiết kế cho cách bạn sống</h1>
            <p className="mt-6 text-lg leading-relaxed text-silver-light">{about.intro}</p>
          </div>
          <div className="flex items-center justify-center lg:col-span-4 lg:col-start-9">
            <LogoMark className="h-40 text-silver/70" />
          </div>
        </div>
      </section>

      <section className="container-site grid gap-10 py-section lg:grid-cols-12" aria-labelledby="story-title">
        <h2 id="story-title" className="text-h2 font-light lg:col-span-4">
          Câu chuyện
        </h2>
        <div className="grid gap-5 text-[1.0625rem] leading-relaxed text-ink lg:col-span-7 lg:col-start-6">
          {about.story.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-cream-dark py-section" aria-labelledby="values-title">
        <div className="container-site">
          <h2 id="values-title" className="text-h2 font-light">
            Điều chúng tôi theo đuổi
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-3">
            {about.values.map((v) => (
              <li key={v.title} className="border-t border-charcoal pt-5">
                <h3 className="font-heading text-sm font-medium tracking-brand-tight uppercase">{v.title}</h3>
                <p className="mt-3 text-ink-muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-site py-section" aria-labelledby="team-title">
        <h2 id="team-title" className="text-h2 font-light">
          Đội ngũ kiến trúc sư
        </h2>
        {about.team.length ? (
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {about.team.map((m) => (
              <li key={m.name}>
                <p className="font-medium">{m.name}</p>
                <p className="text-sm text-ink-muted">{m.role}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 max-w-2xl text-ink-muted">
            Đội ngũ kiến trúc sư, kỹ sư và thợ lành nghề của MINHAT Design đồng hành cùng gia chủ từ buổi khảo sát đầu tiên đến ngày bàn giao.
          </p>
        )}
        {about.awards.length > 0 && (
          <>
            <h3 className="mt-16 font-heading text-h3 font-light">Giải thưởng</h3>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {about.awards.map((a) => (
                <li key={a.title} className="flex gap-6 py-3">
                  <span className="text-ink-muted">{a.year}</span>
                  {a.title}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="border-t border-line py-section" aria-labelledby="how-title">
        <div className="container-site">
          <h2 id="how-title" className="text-h2 font-light">
            Cách chúng tôi làm việc
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {defaultProcess.map((s, i) => (
              <li key={s.title}>
                <span className="font-heading text-sm text-walnut-ink">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-heading text-sm font-medium tracking-brand-tight uppercase">{s.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{s.description}</p>
              </li>
            ))}
          </ol>
          <Link href="/lien-he" className="mt-12 inline-flex h-12 items-center rounded-xs bg-charcoal px-7 font-heading text-xs tracking-brand-tight text-cream uppercase">
            Nhận tư vấn miễn phí
          </Link>
        </div>
      </section>
    </>
  );
}
