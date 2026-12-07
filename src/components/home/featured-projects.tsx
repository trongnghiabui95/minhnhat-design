import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectCard as ProjectCardData } from "@/lib/data/home";
import { ProjectCard } from "@/components/project/project-card";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { cn } from "@/lib/utils";

/**
 * Lưới kiểu tạp chí: từng hàng 2 thẻ lệch nhau 7/5 rồi 5/7; thẻ lẻ cuối cùng trải hết hàng.
 * Mobile: 1 cột.
 */
const layout = (i: number, total: number) => {
  if (i === total - 1 && total % 2 === 1) return { span: "lg:col-span-12", aspect: "aspect-[4/3] lg:aspect-[21/9]" };
  const row = Math.floor(i / 2);
  const first = i % 2 === 0;
  const wide = row % 2 === 0 ? first : !first;
  return wide
    ? { span: "lg:col-span-7", aspect: "aspect-[4/3]" }
    : { span: "lg:col-span-5", aspect: "aspect-[4/3] lg:aspect-[4/5]" };
};

export function FeaturedProjects({ projects }: { projects: ProjectCardData[] }) {
  if (!projects.length) return null;
  return (
    <section aria-labelledby="featured-title" className="py-section">
      <div className="container-site">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="featured-title"
            eyebrow="Dự án nổi bật"
            title="Những không gian chúng tôi tâm đắc"
            description="Mỗi công trình bắt đầu từ câu chuyện riêng của gia chủ: nếp sinh hoạt, sở thích và ngân sách."
          />
          <Link
            href="/du-an"
            className="group inline-flex shrink-0 items-center gap-2 font-heading text-xs font-medium tracking-brand-tight text-charcoal uppercase"
          >
            Xem tất cả dự án
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.25} aria-hidden />
          </Link>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-14 lg:mt-16 lg:grid-cols-12 lg:gap-y-20">
          {projects.map((project, i) => {
            const { span, aspect } = layout(i, projects.length);
            return (
              <Reveal as="li" key={project.id} className={cn(span, i % 2 === 1 && "lg:mt-16")} delay={(i % 2) * 0.08}>
                <ProjectCard
                  project={project}
                  aspect={aspect}
                  sizes={span === "lg:col-span-12" ? "100vw" : span === "lg:col-span-7" ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, 100vw"}
                />
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
