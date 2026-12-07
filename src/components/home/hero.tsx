import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HeroSettings, ProjectCard } from "@/lib/data/home";
import { imageUrl } from "@/lib/image-loader";

/** Hero toàn màn hình: ảnh (hoặc video) của dự án nổi bật, tiêu đề lớn, 2 nút hành động. */
export function Hero({ hero, project, tagline }: { hero: HeroSettings; project: ProjectCard | null; tagline: string }) {
  const cover = project?.cover;
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-charcoal-900 text-cream lg:min-h-[calc(100svh-5rem)]"
    >
      {/* Nền */}
      {hero.videoUrl ? (
        <video
          className="absolute inset-0 -z-20 size-full object-cover"
          src={hero.videoUrl}
          poster={cover ? imageUrl(cover.storagePath, 1280) : undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
      ) : (
        cover && (
          <Image
            src={cover.storagePath}
            alt={cover.alt}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            quality={55}
            className="-z-20 object-cover"
          />
        )
      )}
      {/* Lớp phủ để chữ luôn đọc được (tương phản AA) */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/55 to-charcoal-900/35"
      />

      <div className="container-site pb-14 pt-32 sm:pb-20 lg:pb-24">
        <p className="font-heading text-[0.6875rem] font-normal tracking-brand-wide text-silver-light uppercase sm:text-xs">
          {tagline}
        </p>
        <h1
          id="hero-title"
          className="mt-5 max-w-4xl text-display font-light text-balance text-cream [letter-spacing:0.02em]"
        >
          {hero.title}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-silver-light sm:text-lg">{hero.subtitle}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/du-an"
            className="inline-flex h-12 items-center justify-center rounded-xs bg-cream px-8 font-heading text-xs font-medium tracking-brand-tight text-charcoal uppercase transition-colors hover:bg-silver-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
          >
            Xem dự án
          </Link>
          <Link
            href="#tu-van"
            className="inline-flex h-12 items-center justify-center rounded-xs border border-cream/70 px-8 font-heading text-xs font-medium tracking-brand-tight text-cream uppercase transition-colors hover:border-cream hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
          >
            Tư vấn miễn phí
          </Link>
        </div>

        {project && (
          <Link
            href={`/du-an/${project.slug}`}
            className="group mt-14 inline-flex items-center gap-3 border-t border-silver/30 pt-5 text-sm text-silver-light transition-colors hover:text-cream"
          >
            <span className="font-heading text-[0.625rem] tracking-brand uppercase">Dự án</span>
            <span>{project.title}</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.25} aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}
