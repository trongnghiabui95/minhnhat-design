import Image from "next/image";
import { DeferredImage } from "@/components/media/deferred-image";
import { SaveButton } from "@/components/project/save-button";
import { Eye } from "lucide-react";
import Link from "next/link";
import type { ProjectCard as ProjectCardData } from "@/lib/data/home";
import { formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Thẻ dự án: ảnh bìa (phóng nhẹ khi hover), tên, diện tích, địa điểm, tag phong cách. */
export function ProjectCard({
  project,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  aspect = "aspect-[4/3]",
  priority = false,
  showSave = true,
  showViews = false,
  className,
}: {
  project: ProjectCardData;
  sizes?: string;
  aspect?: string;
  priority?: boolean;
  showSave?: boolean;
  showViews?: boolean;
  className?: string;
}) {
  const meta = [formatArea(project.areaM2), project.location].filter(Boolean).join(" · ");
  return (
    <article className={cn("group relative", className)}>
      <Link
        href={`/du-an/${project.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
      >
        <div className={cn("relative overflow-hidden bg-cream-dark", aspect)}>
          {project.cover &&
            (priority ? (
              <Image
                src={project.cover.storagePath}
                alt={project.cover.alt}
                fill
                sizes={sizes}
                priority
                className="object-cover transition-transform duration-[900ms] ease-brand group-hover:scale-[1.04]"
              />
            ) : (
              <DeferredImage
                src={project.cover.storagePath}
                alt={project.cover.alt}
                fill
                sizes={sizes}
                className="object-cover transition-transform duration-[900ms] ease-brand group-hover:scale-[1.04]"
              />
            ))}
        </div>
        <div className="mt-5">
          {project.styles.length > 0 && (
            <p className="font-heading text-[0.6875rem] font-medium tracking-brand text-walnut-ink uppercase">
              {project.styles.map((s) => s.name).join(" · ")}
            </p>
          )}
          <h3 className="mt-2 text-h3 font-normal text-ink transition-colors group-hover:text-charcoal-700">
            {project.title}
          </h3>
          {(meta || (showViews && project.viewCount != null)) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm text-ink-muted">
              {meta && <span>{meta}</span>}
              {showViews && project.viewCount != null && (
                <span className="inline-flex items-center gap-1" aria-label={`${project.viewCount} lượt xem`}>
                  <Eye className="size-3.5" strokeWidth={1.5} aria-hidden />
                  {project.viewCount}
                </span>
              )}
            </p>
          )}
        </div>
      </Link>
      {showSave && (
        <SaveButton
          className="absolute top-3 right-3"
          item={{
            type: "project",
            id: project.id,
            projectId: project.id,
            slug: project.slug,
            title: project.title,
            storagePath: project.cover?.storagePath ?? null,
          }}
        />
      )}
    </article>
  );
}
