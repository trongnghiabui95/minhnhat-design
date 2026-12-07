import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BeforeAfter as BeforeAfterData } from "@/lib/data/home";
import { BeforeAfterSlider } from "@/components/home/before-after-slider";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/motion/reveal";

export function BeforeAfter({ data }: { data: BeforeAfterData | null }) {
  if (!data) return null;
  return (
    <section aria-labelledby="before-after-title" className="bg-cream-dark py-section">
      <div className="container-site">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="before-after-title"
            eyebrow="Trước & Sau"
            title="Thay đổi nhìn thấy được"
            description={`Kéo thanh trượt để xem ${data.projectTitle} trước và sau khi MINHAT Design cải tạo.`}
          />
          <Link
            href={`/du-an/${data.projectSlug}`}
            className="group inline-flex shrink-0 items-center gap-2 font-heading text-xs font-medium tracking-brand-tight text-charcoal uppercase"
          >
            Xem dự án
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.25} aria-hidden />
          </Link>
        </div>
        <Reveal className="mt-12 lg:mt-16">
          <BeforeAfterSlider before={data.before} after={data.after} />
        </Reveal>
      </div>
    </section>
  );
}
