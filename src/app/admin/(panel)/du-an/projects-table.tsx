"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { flexRender, type RowSelectionState, type SortingState } from "@tanstack/react-table";
import {
  getPaginationRowModel,
  getSortedRowModel,
  legacyCreateColumnHelper,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import { ArrowUpDown, Copy, ExternalLink, Loader2, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { AdminProjectRow } from "@/lib/data/admin-projects";
import type { Category } from "@/types/database";
import { PROJECT_STATUS_LABEL } from "@/lib/labels";
import { formatNumber } from "@/lib/format";
import { formatDateTime } from "@/lib/dates";
import { inputClass } from "@/components/admin/form-field";
import { cn } from "@/lib/utils";
import { bulkSetProjectStatusAction, duplicateProjectAction, setFeaturedAction } from "./actions";

const helper = legacyCreateColumnHelper<AdminProjectRow>();

const statusClass: Record<AdminProjectRow["status"], string> = {
  published: "bg-green-100 text-green-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-secondary text-ink-muted",
};

function StatusBadge({ row }: { row: AdminProjectRow }) {
  const scheduled = row.status === "published" && row.published_at && new Date(row.published_at) > new Date();
  return (
    <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs whitespace-nowrap", statusClass[row.status])}>
      {scheduled ? `Hẹn đăng ${formatDateTime(row.published_at!).split(" ")[0]}` : PROJECT_STATUS_LABEL[row.status]}
    </span>
  );
}

function FeaturedToggle({ row }: { row: AdminProjectRow }) {
  const [pending, start] = useTransition();
  const [on, setOn] = useState(row.is_featured);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          setOn(!on);
          const r = await setFeaturedAction(row.id, !on);
          if (!r.ok) {
            setOn(on);
            toast.error(r.message);
          }
        })
      }
      className="inline-flex size-8 items-center justify-center rounded-md hover:bg-secondary"
    >
      <Star className={cn("size-4", on ? "fill-walnut text-walnut-ink" : "text-ink-muted")} strokeWidth={1.5} />
    </button>
  );
}

export function ProjectsTable({
  projects,
  categories,
}: {
  projects: AdminProjectRow[];
  categories: Category[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pending, start] = useTransition();

  const data = useMemo(() => {
    const q = query
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .toLowerCase()
      .trim();
    return projects.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (category !== "all" && !p.categories.some((c) => c.id === category)) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.slug}`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
      return hay.includes(q);
    });
  }, [projects, query, status, category]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.display({
          id: "select",
          header: ({ table }) => (
            <input
              type="checkbox"
              aria-label="Chọn tất cả"
              checked={table.getIsAllPageRowsSelected()}
              onChange={(e) => table.toggleAllPageRowsSelected(e.target.checked)}
              className="size-4 accent-charcoal"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              aria-label={`Chọn ${row.original.title}`}
              checked={row.getIsSelected()}
              onChange={(e) => row.toggleSelected(e.target.checked)}
              className="size-4 accent-charcoal"
            />
          ),
        }),
        helper.accessor("title", {
          header: "Dự án",
          cell: ({ row }) => (
            <div className="flex min-w-56 items-center gap-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded bg-secondary">
                {row.original.cover && (
                  <Image src={row.original.cover} alt="" fill sizes="48px" className="object-cover" />
                )}
              </span>
              <span className="min-w-0">
                <Link href={`/admin/du-an/${row.original.id}`} className="font-medium text-ink hover:underline">
                  {row.original.title}
                </Link>
                <span className="block truncate text-xs text-ink-muted">/du-an/{row.original.slug}</span>
              </span>
            </div>
          ),
        }),
        helper.display({
          id: "styles",
          header: "Phong cách",
          cell: ({ row }) => (
            <span className="text-sm text-ink-muted">
              {row.original.categories
                .filter((c) => c.type === "style")
                .map((c) => c.name)
                .join(", ") || "—"}
            </span>
          ),
        }),
        helper.accessor("status", { header: "Trạng thái", cell: ({ row }) => <StatusBadge row={row.original} /> }),
        helper.accessor("is_featured", { header: "Nổi bật", cell: ({ row }) => <FeaturedToggle row={row.original} /> }),
        helper.accessor("view_count", {
          header: "Lượt xem",
          cell: (c) => <span className="tabular-nums">{formatNumber(c.getValue())}</span>,
        }),
        helper.accessor("updated_at", {
          header: "Ngày sửa",
          cell: (c) => <span className="text-sm whitespace-nowrap text-ink-muted">{formatDateTime(c.getValue())}</span>,
        }),
        helper.display({
          id: "actions",
          header: () => <span className="sr-only">Thao tác</span>,
          cell: ({ row }) => (
            <div className="flex justify-end gap-1">
              <a
                href={`/api/xem-truoc?slug=${row.original.slug}`}
                target="_blank"
                rel="noreferrer"
                title="Xem trước"
                aria-label={`Xem trước ${row.original.title}`}
                className="inline-flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-secondary hover:text-ink"
              >
                <ExternalLink className="size-4" strokeWidth={1.5} />
              </a>
              <button
                type="button"
                title="Nhân bản"
                aria-label={`Nhân bản ${row.original.title}`}
                onClick={() =>
                  start(async () => {
                    const r = await duplicateProjectAction(row.original.id);
                    if (r.ok && r.data) {
                      toast.success(r.message);
                      router.push(`/admin/du-an/${r.data.id}`);
                    } else if (!r.ok) toast.error(r.message);
                  })
                }
                className="inline-flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-secondary hover:text-ink"
              >
                <Copy className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          ),
        }),
      ]),
    [router],
  );

  const table = useLegacyTable({
    data,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getRowId: (r) => r.id,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 20 } },
    enableRowSelection: true,
  });

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
  const bulk = (s: "published" | "draft" | "archived") =>
    start(async () => {
      const r = await bulkSetProjectStatusAction(selectedIds, s);
      if (r.ok) {
        toast.success(r.message);
        setRowSelection({});
        router.refresh();
      } else toast.error(r.message);
    });

  const sortable = new Set(["title", "status", "view_count", "updated_at"]);
  const { pageIndex, pageSize } = table.getState().pagination;

  return (
    <div className="rounded-lg border border-line bg-white">
      {/* Bộ lọc */}
      <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Tìm dự án</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              table.setPageIndex(0);
            }}
            placeholder="Tìm theo tên (không cần dấu)…"
            className={cn(inputClass, "pl-9")}
          />
        </label>
        <select
          aria-label="Lọc theo trạng thái"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            table.setPageIndex(0);
          }}
          className={cn(inputClass, "md:w-40")}
        >
          <option value="all">Mọi trạng thái</option>
          <option value="published">Đã đăng</option>
          <option value="draft">Nháp</option>
          <option value="archived">Lưu trữ</option>
        </select>
        <select
          aria-label="Lọc theo danh mục"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            table.setPageIndex(0);
          }}
          className={cn(inputClass, "md:w-48")}
        >
          <option value="all">Mọi danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Thao tác hàng loạt */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-secondary/60 px-4 py-2.5 text-sm">
          <span className="mr-2">Đã chọn {selectedIds.length}</span>
          {(
            [
              ["published", "Đăng"],
              ["draft", "Ẩn (nháp)"],
              ["archived", "Lưu trữ"],
            ] as const
          ).map(([s, label]) => (
            <button
              key={s}
              type="button"
              disabled={pending}
              onClick={() => bulk(s)}
              className="h-8 rounded-md border border-line bg-white px-3 hover:border-charcoal disabled:opacity-50"
            >
              {label}
            </button>
          ))}
          {pending && <Loader2 className="size-4 animate-spin" aria-label="Đang xử lý" />}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-ink-muted">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} scope="col" className="px-4 py-3 font-medium">
                    {sortable.has(h.column.id) ? (
                      <button
                        type="button"
                        onClick={h.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 hover:text-ink"
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        <ArrowUpDown className="size-3" aria-hidden />
                      </button>
                    ) : (
                      flexRender(h.column.columnDef.header, h.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-ink-muted">
                  Không có dự án phù hợp.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className={cn("border-b border-line last:border-0", row.getIsSelected() && "bg-secondary/40")}>
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2.5 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-ink-muted">
        <span>
          {data.length === 0 ? 0 : pageIndex * pageSize + 1}–{Math.min(data.length, (pageIndex + 1) * pageSize)} / {data.length}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-8 rounded-md border border-line px-3 disabled:opacity-40"
          >
            Trước
          </button>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-8 rounded-md border border-line px-3 disabled:opacity-40"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
}
