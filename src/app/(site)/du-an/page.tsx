import type { Metadata } from "next";
import { ProjectFiltersBar } from "@/components/projects/project-filters";
import { EmptyResults, MasonryResults, ProjectGridResults } from "@/components/projects/project-results";
import { getProjectFacets, searchProjectImages, searchProjects } from "@/lib/data/projects";
import { filtersToQuery, parseProjectFilters } from "@/lib/project-filters";

export const metadata: Metadata = {
  title: "Dự án thiết kế nội thất & kiến trúc",
  description:
    "Xem các dự án nhà phố, căn hộ, biệt thự do MINHAT Design thiết kế và thi công: lọc theo phong cách Japandi, Indochine, Hiện đại, Bắc Âu…",
  alternates: { canonical: "/du-an" },
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseProjectFilters(await searchParams);
  const query = filtersToQuery(filters);
  const [facets, grid, images] = await Promise.all([
    getProjectFacets(),
    filters.view === "luoi" ? searchProjects(filters) : Promise.resolve(null),
    filters.view === "anh" ? searchProjectImages(filters) : Promise.resolve(null),
  ]);
  const total = grid?.total ?? images?.total ?? 0;

  return (
    <>
      <header className="container-site pt-12 pb-8 sm:pt-16">
        <p className="eyebrow">Dự án</p>
        <h1 className="mt-3 text-h1 font-light text-ink">Không gian chúng tôi đã thiết kế</h1>
        <p className="mt-3 max-w-2xl text-ink-muted">Lọc theo phong cách, không gian, diện tích và ngân sách để tìm cảm hứng cho ngôi nhà của bạn.</p>
      </header>
      <ProjectFiltersBar filters={filters} facets={facets} total={total} />
      <section className="container-site py-10 sm:py-14" aria-label="Kết quả">
        {total === 0 ? (
          <EmptyResults clearHref="/du-an" />
        ) : grid ? (
          <ProjectGridResults key={query} initial={grid.items} total={grid.total} query={query} />
        ) : (
          <MasonryResults key={query} initial={images!.items} total={images!.total} query={query} />
        )}
      </section>
    </>
  );
}
