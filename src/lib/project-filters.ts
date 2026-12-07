/**
 * Bộ lọc danh sách dự án, lưu trên URL (?style=japandi&space=phong-khach...) để chia sẻ được.
 * Dùng chung cho server (đọc searchParams) và client (thanh lọc).
 */

export const BUDGET_BUCKETS = [
  { key: "duoi-500-trieu", label: "Dưới 500 triệu", min: null, max: 500 },
  { key: "500-trieu-1-ty", label: "500 triệu – 1 tỷ", min: 500, max: 1000 },
  { key: "1-3-ty", label: "1 – 3 tỷ", min: 1000, max: 3000 },
  { key: "tren-3-ty", label: "Trên 3 tỷ", min: 3000, max: null },
] as const;

export const SORTS = [
  { key: "moi-nhat", label: "Mới nhất" },
  { key: "xem-nhieu", label: "Xem nhiều" },
  { key: "thich-nhieu", label: "Thích nhiều" },
] as const;

export const AREA_MIN = 0;
export const AREA_MAX = 600;

export type SortKey = (typeof SORTS)[number]["key"];
export type ViewMode = "luoi" | "anh";

export interface ProjectFilters {
  q: string;
  styles: string[];
  space: string | null;
  building: string | null;
  areaMin: number | null;
  areaMax: number | null;
  budget: string | null;
  year: number | null;
  sort: SortKey;
  view: ViewMode;
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

type Params = Record<string, string | string[] | undefined> | URLSearchParams;

function getAll(sp: Params, key: string): string[] {
  if (sp instanceof URLSearchParams) return sp.getAll(key);
  const v = sp[key];
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}
const get = (sp: Params, key: string) => getAll(sp, key)[0];

export function parseProjectFilters(sp: Params): ProjectFilters {
  const num = (v?: string) => (v && /^\d+(\.\d+)?$/.test(v) ? Number(v) : null);
  const styles = getAll(sp, "style")
    .flatMap((s) => s.split(","))
    .filter((s) => SLUG.test(s))
    .slice(0, 10);
  const space = get(sp, "space");
  const building = get(sp, "building");
  const budget = get(sp, "budget");
  const sort = get(sp, "sort");
  const year = num(get(sp, "year"));
  return {
    q: (get(sp, "q") ?? "").trim().slice(0, 80),
    styles: [...new Set(styles)],
    space: space && SLUG.test(space) ? space : null,
    building: building && SLUG.test(building) ? building : null,
    areaMin: num(get(sp, "dt_tu")),
    areaMax: num(get(sp, "dt_den")),
    budget: BUDGET_BUCKETS.some((b) => b.key === budget) ? budget! : null,
    year: year && year >= 1990 && year <= 2100 ? year : null,
    sort: SORTS.some((s) => s.key === sort) ? (sort as SortKey) : "moi-nhat",
    view: get(sp, "xem") === "anh" ? "anh" : "luoi",
  };
}

/** Bộ lọc → query string (bỏ giá trị mặc định cho gọn link). */
export function filtersToQuery(f: Partial<ProjectFilters>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.styles?.length) p.set("style", f.styles.join(","));
  if (f.space) p.set("space", f.space);
  if (f.building) p.set("building", f.building);
  if (f.areaMin != null && f.areaMin > AREA_MIN) p.set("dt_tu", String(f.areaMin));
  if (f.areaMax != null && f.areaMax < AREA_MAX) p.set("dt_den", String(f.areaMax));
  if (f.budget) p.set("budget", f.budget);
  if (f.year) p.set("year", String(f.year));
  if (f.sort && f.sort !== "moi-nhat") p.set("sort", f.sort);
  if (f.view === "anh") p.set("xem", "anh");
  return p.toString();
}

export function hasActiveFilters(f: ProjectFilters) {
  return Boolean(
    f.q || f.styles.length || f.space || f.building || f.areaMin != null || f.areaMax != null || f.budget || f.year,
  );
}

export const PAGE_SIZE = 12;
