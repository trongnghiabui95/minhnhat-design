"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { DndContext, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Columns3, Download, List, Loader2, Mail, Phone, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { setLeadStatusAction } from "@/app/admin/(panel)/_actions/moderation";
import type { AdminLead, LeadFilters } from "@/lib/data/admin-leads";
import { LEAD_STATUSES, LEAD_STATUS_LABEL } from "@/lib/labels";
import { formatDateTime, timeAgo } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { inputClass } from "@/components/admin/form-field";
import type { LeadStatus } from "@/types/database";
import { cn } from "@/lib/utils";

const statusClass: Record<LeadStatus, string> = {
  new: "bg-walnut text-cream",
  contacted: "bg-blue-100 text-blue-800",
  quoted: "bg-amber-100 text-amber-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-secondary text-ink-muted",
};

function NotifiedBadges({ lead }: { lead: AdminLead }) {
  return (
    <span className="inline-flex gap-1.5">
      <span title={lead.notified_email ? "Đã gửi email" : "Chưa gửi email"} className={lead.notified_email ? "text-green-700" : "text-ink-muted/40"}>
        <Mail className="size-4" aria-label={lead.notified_email ? "Email: đã gửi" : "Email: chưa gửi"} />
      </span>
      <span title={lead.notified_telegram ? "Đã gửi Telegram" : "Chưa gửi Telegram"} className={lead.notified_telegram ? "text-green-700" : "text-ink-muted/40"}>
        <Send className="size-4" aria-label={lead.notified_telegram ? "Telegram: đã gửi" : "Telegram: chưa gửi"} />
      </span>
    </span>
  );
}

function StatusSelect({ lead }: { lead: AdminLead }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex items-center gap-1">
      <select
        aria-label={`Trạng thái của ${lead.full_name}`}
        value={lead.status}
        disabled={pending}
        onChange={(e) =>
          start(async () => {
            const r = await setLeadStatusAction({ ids: [lead.id], status: e.target.value });
            if (!r.ok) toast.error(r.message);
            router.refresh();
          })
        }
        className={cn("h-7 rounded-full border-0 px-2 text-xs", statusClass[lead.status])}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s} className="bg-white text-ink">
            {LEAD_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="size-3.5 animate-spin" />}
    </span>
  );
}

function KanbanCard({ lead }: { lead: AdminLead }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: lead.id });
  return (
    <li
      ref={setNodeRef}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={cn("rounded-md border border-line bg-white p-3 text-sm shadow-xs", isDragging && "z-20 shadow-lg ring-2 ring-charcoal")}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing" aria-roledescription="Thẻ kéo thả được">
        <p className={cn("text-ink", lead.status === "new" && "font-semibold")}>{lead.full_name}</p>
        <p className="text-xs text-ink-muted">{lead.phone}</p>
        {lead.message && <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{lead.message}</p>}
        <p className="mt-2 text-[0.6875rem] text-ink-muted">{timeAgo(lead.created_at)}</p>
      </div>
      <Link href={`/admin/khach-hang/${lead.id}`} className="mt-1 inline-block text-xs text-walnut-ink hover:underline">
        Chi tiết
      </Link>
    </li>
  );
}

function KanbanColumn({ status, leads }: { status: LeadStatus; leads: AdminLead[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} aria-label={LEAD_STATUS_LABEL[status]} className={cn("flex min-w-64 flex-1 flex-col rounded-lg bg-secondary/70 p-2", isOver && "ring-2 ring-charcoal")}>
      <h2 className="flex items-center justify-between px-1.5 py-1 text-sm font-medium text-ink">
        {LEAD_STATUS_LABEL[status]} <span className="text-xs text-ink-muted tabular-nums">{leads.length}</span>
      </h2>
      <ul className="mt-1 grid gap-2">
        {leads.map((l) => (
          <KanbanCard key={l.id} lead={l} />
        ))}
      </ul>
    </section>
  );
}

export function LeadsView({
  leads,
  projects,
  filters,
  view,
}: {
  leads: AdminLead[];
  projects: { id: string; title: string }[];
  filters: LeadFilters;
  view: "list" | "kanban";
  isAdmin: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [local, setLocal] = useState(leads);
  const [prevLeads, setPrevLeads] = useState(leads);
  if (prevLeads !== leads) {
    setPrevLeads(leads);
    setLocal(leads);
  }
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor));

  const params = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { ...filters, view, ...patch } as Record<string, string | undefined>;
    for (const [k, v] of Object.entries(merged)) if (v && !(k === "view" && v === "list")) p.set(k, v);
    return p.toString();
  };
  const go = (patch: Record<string, string | undefined>) => router.push(`${pathname}?${params(patch)}`);

  const byStatus = useMemo(() => {
    const m = Object.fromEntries(LEAD_STATUSES.map((s) => [s, [] as AdminLead[]])) as Record<LeadStatus, AdminLead[]>;
    for (const l of local) m[l.status].push(l);
    return m;
  }, [local]);

  async function onDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    const to = e.over?.id as LeadStatus | undefined;
    const lead = local.find((l) => l.id === id);
    if (!to || !lead || lead.status === to) return;
    setLocal((ls) => ls.map((l) => (l.id === id ? { ...l, status: to } : l)));
    const r = await setLeadStatusAction({ ids: [id], status: to });
    if (!r.ok) {
      toast.error(r.message);
      setLocal((ls) => ls.map((l) => (l.id === id ? { ...l, status: lead.status } : l)));
    } else toast.success(`${lead.full_name} → ${LEAD_STATUS_LABEL[to]}`);
  }

  const exportQuery = new URLSearchParams(
    Object.entries({ from: filters.from, to: filters.to, status: filters.status, project: filters.project }).filter(([, v]) => v) as [string, string][],
  ).toString();

  return (
    <div className="grid gap-4">
      <form
        className="grid gap-3 rounded-lg border border-line bg-white p-4 md:grid-cols-[1fr_auto_auto_auto_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          go({
            q: String(fd.get("q") ?? "") || undefined,
            status: String(fd.get("status") ?? "") || undefined,
            project: String(fd.get("project") ?? "") || undefined,
            from: String(fd.get("from") ?? "") || undefined,
            to: String(fd.get("to") ?? "") || undefined,
          });
        }}
      >
        <label className="relative">
          <span className="sr-only">Tìm theo tên hoặc số điện thoại</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input name="q" defaultValue={filters.q} placeholder="Tên hoặc số điện thoại…" className={cn(inputClass, "pl-9")} />
        </label>
        <select name="status" aria-label="Trạng thái" defaultValue={filters.status ?? ""} className={inputClass}>
          <option value="">Mọi trạng thái</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {LEAD_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select name="project" aria-label="Dự án quan tâm" defaultValue={filters.project ?? ""} className={cn(inputClass, "md:w-52")}>
          <option value="">Mọi dự án</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1.5">
          <input type="date" name="from" aria-label="Từ ngày" defaultValue={filters.from} className={cn(inputClass, "w-36")} />
          <span className="text-ink-muted">–</span>
          <input type="date" name="to" aria-label="Đến ngày" defaultValue={filters.to} className={cn(inputClass, "w-36")} />
        </div>
        <button type="submit" className="h-10 rounded-md bg-charcoal px-4 text-sm text-cream">
          Lọc
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border border-line bg-white p-0.5" role="group" aria-label="Kiểu hiển thị">
          <button type="button" onClick={() => go({ view: "list" })} aria-pressed={view === "list"} className={cn("inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm", view === "list" ? "bg-charcoal text-cream" : "text-ink")}>
            <List className="size-4" /> Danh sách
          </button>
          <button type="button" onClick={() => go({ view: "kanban" })} aria-pressed={view === "kanban"} className={cn("inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm", view === "kanban" ? "bg-charcoal text-cream" : "text-ink")}>
            <Columns3 className="size-4" /> Kanban
          </button>
        </div>
        <span className="flex-1" />
        <a href={`/api/admin/khach-hang/xuat?format=xlsx&${exportQuery}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm hover:border-charcoal">
          <Download className="size-4" /> Excel
        </a>
        <a href={`/api/admin/khach-hang/xuat?format=csv&${exportQuery}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm hover:border-charcoal">
          <Download className="size-4" /> CSV
        </a>
      </div>

      {view === "kanban" ? (
        <DndContext id="dnd-leads-kanban" sensors={sensors} onDragEnd={onDragEnd}>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {LEAD_STATUSES.map((s) => (
              <KanbanColumn key={s} status={s} leads={byStatus[s]} />
            ))}
          </div>
        </DndContext>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs text-ink-muted">
              <tr>
                {["Thời gian", "Họ tên", "Số điện thoại", "Nhu cầu", "m²", "Ngân sách", "Dự án quan tâm", "Trạng thái", "Đã thông báo"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {local.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-ink-muted">
                    Không có khách phù hợp.
                  </td>
                </tr>
              ) : (
                local.map((l) => (
                  <tr key={l.id} className={cn("border-b border-line last:border-0", l.status === "new" && "bg-walnut/5 font-semibold")}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-ink-muted" title={formatDateTime(l.created_at)}>
                      {formatDateTime(l.created_at)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/khach-hang/${l.id}`} className="text-ink hover:underline">
                        {l.full_name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1 text-ink hover:underline">
                        <Phone className="size-3.5" aria-hidden /> {l.phone}
                      </a>
                    </td>
                    <td className="max-w-64 px-4 py-2.5 font-normal text-ink-muted">
                      <span className="line-clamp-2">{l.message ?? "—"}</span>
                    </td>
                    <td className="px-4 py-2.5 font-normal tabular-nums">{l.area_m2 ? formatNumber(Number(l.area_m2)) : "—"}</td>
                    <td className="px-4 py-2.5 font-normal whitespace-nowrap">{l.budget_range ?? "—"}</td>
                    <td className="px-4 py-2.5 font-normal">{l.projects?.title ?? "—"}</td>
                    <td className="px-4 py-2.5 font-normal">
                      <StatusSelect lead={l} />
                    </td>
                    <td className="px-4 py-2.5">
                      <NotifiedBadges lead={l} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
