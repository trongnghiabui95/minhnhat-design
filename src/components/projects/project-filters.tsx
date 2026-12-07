"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronDown, Grid2x2, LayoutDashboard, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { RangeSlider } from "@/components/projects/range-slider";
import type { ProjectFacets } from "@/lib/data/projects";
import {
  AREA_MAX,
  AREA_MIN,
  BUDGET_BUCKETS,
  filtersToQuery,
  hasActiveFilters,
  SORTS,
  type ProjectFilters,
} from "@/lib/project-filters";
import { cn } from "@/lib/utils";

const triggerClass =
  "inline-flex h-10 items-center gap-1.5 rounded-xs border border-line bg-white px-3.5 text-sm text-ink transition-colors hover:border-charcoal data-[state=open]:border-charcoal";
const optionClass = "flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 text-sm hover:bg-secondary";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line py-5 first:pt-0">
      <legend className="mb-3 font-heading text-xs font-medium tracking-brand-tight text-ink uppercase">{title}</legend>
      {children}
    </fieldset>
  );
}

export function ProjectFiltersBar({
  filters,
  facets,
  total,
  basePath = "/du-an",
  lockedStyle,
}: {
  filters: ProjectFilters;
  facets: ProjectFacets;
  total: number;
  basePath?: string;
  /** Trang /phong-cach/[slug]: phong cách cố định, không hiện trong bộ lọc */
  lockedStyle?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(filters.q);
  const [sheet, setSheet] = useState(false);
  const firstRun = useRef(true);

  const apply = (patch: Partial<ProjectFilters>) => {
    const next = { ...filters, ...patch };
    if (lockedStyle) next.styles = next.styles.filter((s) => s !== lockedStyle);
    const query = filtersToQuery(next);
    start(() => router.replace(`${basePath ?? pathname}${query ? `?${query}` : ""}`, { scroll: false }));
  };

  // Tìm kiếm: đợi người dùng gõ xong 400ms
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const t = setTimeout(() => {
      if (q.trim() !== filters.q) apply({ q: q.trim() });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const styleName = (slug: string) => facets.styles.find((s) => s.slug === slug)?.name ?? slug;
  const toggleStyle = (slug: string) =>
    apply({ styles: filters.styles.includes(slug) ? filters.styles.filter((s) => s !== slug) : [...filters.styles, slug] });
  const area: [number, number] = [filters.areaMin ?? AREA_MIN, filters.areaMax ?? AREA_MAX];
  const styleOptions = facets.styles.filter((s) => s.slug !== lockedStyle);

  // Chip các bộ lọc đang bật
  const chips: { key: string; label: string; clear: () => void }[] = [
    ...(filters.q ? [{ key: "q", label: `“${filters.q}”`, clear: () => (setQ(""), apply({ q: "" })) }] : []),
    ...filters.styles
      .filter((s) => s !== lockedStyle)
      .map((s) => ({ key: `style-${s}`, label: styleName(s), clear: () => toggleStyle(s) })),
    ...(filters.space
      ? [{ key: "space", label: facets.spaces.find((s) => s.slug === filters.space)?.name ?? filters.space, clear: () => apply({ space: null }) }]
      : []),
    ...(filters.building
      ? [{ key: "building", label: facets.buildings.find((s) => s.slug === filters.building)?.name ?? filters.building, clear: () => apply({ building: null }) }]
      : []),
    ...(filters.areaMin != null || filters.areaMax != null
      ? [{ key: "area", label: `${area[0]}–${area[1] >= AREA_MAX ? `${AREA_MAX}+` : area[1]} m²`, clear: () => apply({ areaMin: null, areaMax: null }) }]
      : []),
    ...(filters.budget ? [{ key: "budget", label: BUDGET_BUCKETS.find((b) => b.key === filters.budget)!.label, clear: () => apply({ budget: null }) }] : []),
    ...(filters.year ? [{ key: "year", label: `Năm ${filters.year}`, clear: () => apply({ year: null }) }] : []),
  ];
  const activeCount = chips.filter((c) => c.key !== "q").length;

  const panels = {
    style: (
      <div className="grid gap-0.5">
        {styleOptions.map((s) => (
          <label key={s.slug} className={optionClass}>
            <input type="checkbox" checked={filters.styles.includes(s.slug)} onChange={() => toggleStyle(s.slug)} className="size-4 accent-charcoal" />
            {s.name}
          </label>
        ))}
      </div>
    ),
    space: (
      <div className="grid gap-0.5" role="radiogroup" aria-label="Không gian">
        {[{ slug: "", name: "Tất cả" }, ...facets.spaces].map((s) => (
          <label key={s.slug || "all"} className={optionClass}>
            <input type="radio" name="space" checked={(filters.space ?? "") === s.slug} onChange={() => apply({ space: s.slug || null })} className="size-4 accent-charcoal" />
            {s.name}
          </label>
        ))}
      </div>
    ),
    building: (
      <div className="grid gap-0.5" role="radiogroup" aria-label="Loại công trình">
        {[{ slug: "", name: "Tất cả" }, ...facets.buildings].map((s) => (
          <label key={s.slug || "all"} className={optionClass}>
            <input type="radio" name="building" checked={(filters.building ?? "") === s.slug} onChange={() => apply({ building: s.slug || null })} className="size-4 accent-charcoal" />
            {s.name}
          </label>
        ))}
      </div>
    ),
    area: (
      <RangeSlider
        min={AREA_MIN}
        max={AREA_MAX}
        step={10}
        value={area}
        format={(v) => `${v} m²`}
        labels={["Diện tích từ", "Diện tích đến"]}
        onCommit={([a, b]) => apply({ areaMin: a > AREA_MIN ? a : null, areaMax: b < AREA_MAX ? b : null })}
      />
    ),
    budget: (
      <div className="grid gap-0.5" role="radiogroup" aria-label="Ngân sách">
        {[{ key: "", label: "Tất cả" }, ...BUDGET_BUCKETS].map((b) => (
          <label key={b.key || "all"} className={optionClass}>
            <input type="radio" name="budget" checked={(filters.budget ?? "") === b.key} onChange={() => apply({ budget: b.key || null })} className="size-4 accent-charcoal" />
            {b.label}
          </label>
        ))}
      </div>
    ),
    year: (
      <div className="grid max-h-64 gap-0.5 overflow-y-auto" role="radiogroup" aria-label="Năm">
        {[0, ...facets.years].map((y) => (
          <label key={y} className={optionClass}>
            <input type="radio" name="year" checked={(filters.year ?? 0) === y} onChange={() => apply({ year: y || null })} className="size-4 accent-charcoal" />
            {y || "Tất cả"}
          </label>
        ))}
      </div>
    ),
  };

  const popover = (label: string, active: boolean, content: React.ReactNode, wide = false) => (
    <Popover>
      <PopoverTrigger className={cn(triggerClass, active && "border-charcoal bg-secondary")}>
        {label}
        <ChevronDown className="size-4 text-ink-muted" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" className={cn("rounded-xs p-3", wide ? "w-80" : "w-60")}>
        {content}
      </PopoverContent>
    </Popover>
  );

  const searchBox = (
    <label className="relative block min-w-0 flex-1 lg:max-w-xs">
      <span className="sr-only">Tìm theo tên, địa điểm, vật liệu</span>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tên, địa điểm, vật liệu…"
        className="h-10 w-full rounded-xs border border-line bg-white pr-3 pl-9 text-sm outline-none placeholder:text-ink-muted/70 focus:border-charcoal"
      />
    </label>
  );

  const viewToggle = (
    <div className="inline-flex rounded-xs border border-line bg-white p-0.5" role="group" aria-label="Kiểu hiển thị">
      <button
        type="button"
        onClick={() => apply({ view: "luoi" })}
        aria-pressed={filters.view === "luoi"}
        title="Lưới dự án"
        className={cn("inline-flex size-9 items-center justify-center rounded-xs", filters.view === "luoi" ? "bg-charcoal text-cream" : "text-ink-muted")}
      >
        <Grid2x2 className="size-4" aria-hidden />
        <span className="sr-only">Lưới dự án</span>
      </button>
      <button
        type="button"
        onClick={() => apply({ view: "anh" })}
        aria-pressed={filters.view === "anh"}
        title="Xem từng ảnh"
        className={cn("inline-flex size-9 items-center justify-center rounded-xs", filters.view === "anh" ? "bg-charcoal text-cream" : "text-ink-muted")}
      >
        <LayoutDashboard className="size-4" aria-hidden />
        <span className="sr-only">Xem từng ảnh</span>
      </button>
    </div>
  );

  const sortSelect = (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only lg:not-sr-only lg:text-ink-muted">Sắp xếp</span>
      <select
        value={filters.sort}
        onChange={(e) => apply({ sort: e.target.value as ProjectFilters["sort"] })}
        className="h-10 rounded-xs border border-line bg-white px-2.5 text-sm outline-none focus:border-charcoal"
        aria-label="Sắp xếp"
      >
        {SORTS.map((s) => (
          <option key={s.key} value={s.key}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="sticky top-16 z-30 border-b border-line bg-cream/95 backdrop-blur lg:top-20">
      <div className="container-site py-3">
        {/* Desktop */}
        <div className="hidden items-center gap-2 lg:flex">
          {searchBox}
          {styleOptions.length > 0 && popover(`Phong cách${filters.styles.length ? ` (${filters.styles.length})` : ""}`, filters.styles.length > 0, panels.style)}
          {popover("Không gian", !!filters.space, panels.space)}
          {popover("Công trình", !!filters.building, panels.building)}
          {popover("Diện tích", filters.areaMin != null || filters.areaMax != null, panels.area, true)}
          {popover("Ngân sách", !!filters.budget, panels.budget)}
          {facets.years.length > 0 && popover("Năm", !!filters.year, panels.year)}
          <span className="flex-1" />
          {sortSelect}
          {!lockedStyle && viewToggle}
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 lg:hidden">
          {searchBox}
          <button type="button" onClick={() => setSheet(true)} className={cn(triggerClass, activeCount && "border-charcoal")} aria-haspopup="dialog">
            <SlidersHorizontal className="size-4" aria-hidden /> Lọc{activeCount ? ` (${activeCount})` : ""}
          </button>
          {!lockedStyle && viewToggle}
        </div>

        {/* Chip đang lọc */}
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Bộ lọc đang chọn">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={c.clear}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-charcoal/30 bg-white pr-2 pl-3 text-xs text-ink hover:border-charcoal"
                aria-label={`Bỏ lọc ${c.label}`}
              >
                {c.label}
                <X className="size-3.5" aria-hidden />
              </button>
            ))}
            {hasActiveFilters(filters) && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  apply({ q: "", styles: [], space: null, building: null, areaMin: null, areaMax: null, budget: null, year: null });
                }}
                className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
              >
                Xoá tất cả
              </button>
            )}
            {pending && <Loader2 className="size-4 animate-spin text-ink-muted" aria-label="Đang lọc" />}
          </div>
        )}
      </div>

      {/* Ngăn kéo bộ lọc trên mobile */}
      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" className="max-h-[88svh] gap-0 overflow-y-auto rounded-t-md bg-cream p-0">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-cream px-5 py-4">
            <SheetTitle className="font-heading text-sm font-medium tracking-brand-tight uppercase">Bộ lọc</SheetTitle>
            <SheetDescription className="sr-only">Lọc dự án theo phong cách, không gian, diện tích, ngân sách</SheetDescription>
          </div>
          <div className="px-5 py-5">
            <Group title="Sắp xếp">{sortSelect}</Group>
            {styleOptions.length > 0 && <Group title="Phong cách">{panels.style}</Group>}
            <Group title="Không gian">{panels.space}</Group>
            <Group title="Loại công trình">{panels.building}</Group>
            <Group title="Diện tích">{panels.area}</Group>
            <Group title="Ngân sách">{panels.budget}</Group>
            {facets.years.length > 0 && <Group title="Năm">{panels.year}</Group>}
          </div>
          <div className="sticky bottom-0 flex gap-3 border-t border-line bg-cream px-5 py-4">
            <button
              type="button"
              onClick={() => apply({ styles: [], space: null, building: null, areaMin: null, areaMax: null, budget: null, year: null })}
              className="h-12 flex-1 rounded-xs border border-charcoal text-sm"
            >
              Xoá lọc
            </button>
            <button type="button" onClick={() => setSheet(false)} className="h-12 flex-[2] rounded-xs bg-charcoal text-sm text-cream">
              {pending ? "Đang lọc…" : `Xem ${total} dự án`}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
