import type { Metadata } from "next";
import Link from "next/link";
import { Eye, FolderKanban, MessageSquare, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { DailyChart } from "@/components/admin/dashboard/daily-chart";
import { CommentModerationButtons, LeadContactedButton } from "@/components/admin/dashboard/quick-actions";
import { getDashboardData } from "@/lib/data/admin-dashboard";
import { formatDateTime, timeAgo } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { describeActivity, LEAD_STATUS_LABEL } from "@/lib/labels";
import type { LeadStatus } from "@/types/database";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tổng quan" };

const card = "rounded-lg border border-line bg-white";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  href,
}: {
  icon: typeof Eye;
  label: string;
  value: number;
  sub?: string;
  href: string;
}) {
  return (
    <Link href={href} className={cn(card, "group block p-5 transition-colors hover:border-charcoal")}>
      <div className="flex items-center gap-2 text-sm text-ink-muted">
        <Icon className="size-4" strokeWidth={1.5} aria-hidden />
        {label}
      </div>
      <p className="mt-3 font-heading text-3xl font-light text-ink tabular-nums">{formatNumber(value)}</p>
      {sub && <p className="mt-1 text-xs text-ink-muted">{sub}</p>}
    </Link>
  );
}

function TopList({ title, items, unit }: { title: string; items: { id: string; title: string; slug: string; value: number }[]; unit: string }) {
  return (
    <section className={cn(card, "p-5")}>
      <h2 className="text-sm font-medium text-ink">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">Chưa có dữ liệu.</p>
      ) : (
        <ol className="mt-3 divide-y divide-line">
          {items.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="w-5 text-ink-muted tabular-nums">{i + 1}</span>
              <Link href={`/admin/du-an/${p.id}`} className="flex-1 truncate text-ink hover:underline">
                {p.title}
              </Link>
              <span className="text-ink-muted tabular-nums">
                {formatNumber(p.value)} {unit}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default async function DashboardPage() {
  const d = await getDashboardData();
  return (
    <>
      <PageHeader title="Tổng quan" description="Số liệu website và việc cần xử lý." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FolderKanban}
          label="Dự án"
          value={d.projects.published + d.projects.draft}
          sub={`${d.projects.published} đã đăng · ${d.projects.draft} nháp`}
          href="/admin/du-an"
        />
        <StatCard icon={Eye} label="Lượt xem 30 ngày" value={d.views30} href="/admin/du-an" />
        <StatCard icon={Users} label="Khách đăng ký tuần này" value={d.newLeadsThisWeek} href="/admin/khach-hang" />
        <StatCard icon={MessageSquare} label="Bình luận chờ duyệt" value={d.pendingComments} href="/admin/binh-luan" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <DailyChart title="Lượt xem dự án mỗi ngày" unit="lượt xem" data={d.viewsSeries} color="#257de0" />
        <DailyChart title="Khách đăng ký mỗi ngày" unit="khách" data={d.leadsSeries} color="#f47230" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TopList title="Top 5 dự án xem nhiều" items={d.topViewed} unit="lượt xem" />
        <TopList title="Top 5 dự án được lưu nhiều" items={d.topSaved} unit="lượt lưu" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={cn(card, "p-5")}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">Khách đăng ký mới nhất</h2>
            <Link href="/admin/khach-hang" className="text-xs text-ink-muted hover:text-ink">
              Xem tất cả →
            </Link>
          </div>
          {d.latestLeads.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">Chưa có khách đăng ký.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {d.latestLeads.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/khach-hang/${l.id}`}
                      className={cn("hover:underline", l.status === "new" ? "font-semibold text-ink" : "text-ink")}
                    >
                      {l.full_name}
                    </Link>{" "}
                    <a href={`tel:${l.phone}`} className="text-ink-muted hover:text-ink">
                      {l.phone}
                    </a>
                    <p className="truncate text-xs text-ink-muted">
                      {[l.message, l.project].filter(Boolean).join(" · ") || "—"} · {timeAgo(l.created_at)}
                    </p>
                  </div>
                  {l.status === "new" ? (
                    <LeadContactedButton id={l.id} />
                  ) : (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-ink-muted">
                      {LEAD_STATUS_LABEL[l.status as LeadStatus]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cn(card, "p-5")}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">Bình luận chờ duyệt</h2>
            <Link href="/admin/binh-luan" className="text-xs text-ink-muted hover:text-ink">
              Xem tất cả →
            </Link>
          </div>
          {d.pendingCommentList.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">Không có bình luận chờ duyệt.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {d.pendingCommentList.map((c) => (
                <li key={c.id} className="grid gap-2 py-3 text-sm">
                  <p className="text-ink">
                    <span className="font-medium">{c.author_name}</span>
                    {c.project && <span className="text-ink-muted"> · {c.project.title}</span>}
                    <span className="text-xs text-ink-muted"> · {timeAgo(c.created_at)}</span>
                  </p>
                  <p className="line-clamp-2 text-ink-muted">{c.content}</p>
                  <CommentModerationButtons id={c.id} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={cn(card, "mt-4 p-5")}>
        <h2 className="text-sm font-medium text-ink">Hoạt động gần đây</h2>
        {d.activity.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">Chưa có hoạt động.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {d.activity.map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="text-ink">
                  <span className="font-medium">{a.user ?? "Hệ thống"}</span> {describeActivity(a.action, a.entity)}
                </span>
                <time dateTime={a.created_at} title={formatDateTime(a.created_at)} className="text-xs text-ink-muted">
                  {timeAgo(a.created_at)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
