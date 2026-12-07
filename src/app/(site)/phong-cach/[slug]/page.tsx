import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectFiltersBar } from "@/components/projects/project-filters";
import { EmptyResults, ProjectGridResults } from "@/components/projects/project-results";
import { getProjectFacets, searchProjects } from "@/lib/data/projects";
import { filtersToQuery, parseProjectFilters } from "@/lib/project-filters";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const style = (await getProjectFacets()).styles.find((s) => s.slug === slug);
  if (!style) return {};
  return {
    title: `Thiết kế nội thất phong cách ${style.name}`,
    description: style.description ?? `Các dự án phong cách ${style.name} của MINHAT Design.`,
    alternates: { canonical: `/phong-cach/${slug}` },
    openGraph: { images: style.imageUrl ? [{ url: style.imageUrl }] : undefined },
  };
}

export default async function StylePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const facets = await getProjectFacets();
  const style = facets.styles.find((s) => s.slug === slug);
  if (!style) notFound();

  const parsed = parseProjectFilters(await searchParams);
  const filters = { ...parsed, view: "luoi" as const, styles: [slug] };
  const query = filtersToQuery(filters);
  const { items, total } = await searchProjects(filters);

  return (
    <>
      <header className="relative isolate overflow-hidden bg-charcoal text-cream">
        {style.imageUrl && <Image src={style.imageUrl} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />}
        <div className="container-site py-16 sm:py-24">
          <nav aria-label="Đường dẫn" className="text-xs text-silver-light">
            <Link href="/phong-cach" className="hover:text-cream">
              Phong cách
            </Link>{" "}
            / <span aria-current="page">{style.name}</span>
          </nav>
          <h1 className="mt-4 text-display font-light tracking-brand-tight uppercase">{style.name}</h1>
          {style.description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-silver-light">{style.description}</p>}
        </div>
      </header>
      <ProjectFiltersBar filters={filters} facets={facets} total={total} basePath={`/phong-cach/${slug}`} lockedStyle={slug} />
      <section className="container-site py-10 sm:py-14" aria-label={`Dự án phong cách ${style.name}`}>
        {total === 0 ? <EmptyResults clearHref={`/phong-cach/${slug}`} /> : <ProjectGridResults key={query} initial={items} total={total} query={query} />}
      </section>
    </>
  );
}
