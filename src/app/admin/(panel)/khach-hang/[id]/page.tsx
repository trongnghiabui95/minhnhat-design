import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { ZaloIcon } from "@/components/brand/social-icons";
import { requirePageRole } from "@/lib/auth";
import { getLead } from "@/lib/data/admin-leads";
import { formatDateTime } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { LeadNoteForm, LeadStatusControl, DeleteLeadButton } from "./lead-controls";

export const metadata: Metadata = { title: "Chi tiết khách" };

interface IdeaItem {
  type?: string;
  title?: string;
  slug?: string;
  storagePath?: string;
  alt?: string;
}

/** Số VN 0xxxxxxxxx → link Zalo cá nhân. */
const zaloLink = (phone: string) => `https://zalo.me/${phone.replace(/\D/g, "").replace(/^84/, "0")}`;

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requirePageRole("editor");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const lead = await getLead(id);
  if (!lead) notFound();

  const ideas: IdeaItem[] = Array.isArray(lead.ideabook_json) ? (lead.ideabook_json as IdeaItem[]) : [];
  const rows: [string, React.ReactNode][] = [
    ["Thời gian", formatDateTime(lead.created_at)],
    ["Số điện thoại", lead.phone],
    ["Email", lead.email ?? "—"],
    ["Nhu cầu / lời nhắn", <span key="m" className="whitespace-pre-line">{lead.message ?? "—"}</span>],
    ["Diện tích", lead.area_m2 ? `${formatNumber(Number(lead.area_m2))} m²` : "—"],
    ["Ngân sách", lead.budget_range ?? "—"],
    [
      "Dự án quan tâm",
      lead.projects ? (
        <Link key="p" href={`/du-an/${lead.projects.slug}`} target="_blank" className="text-walnut-ink hover:underline">
          {lead.projects.title}
        </Link>
      ) : (
        "—"
      ),
    ],
    ["Nguồn", lead.source ?? "—"],
    ["Đồng ý liên hệ", lead.consent ? "Có" : "Không"],
    ["Đã thông báo", `Email: ${lead.notified_email ? "đã gửi" : "chưa"} · Telegram: ${lead.notified_telegram ? "đã gửi" : "chưa"}`],
  ];

  return (
    <div className="max-w-4xl">
      <Link href="/admin/khach-hang" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Danh sách khách
      </Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="flex-1 font-heading text-xl text-ink">{lead.full_name}</h1>
        <LeadStatusControl id={lead.id} status={lead.status} />
        <a href={`tel:${lead.phone}`} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream">
          <Phone className="size-4" /> Gọi
        </a>
        <a href={zaloLink(lead.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line bg-white px-4 text-sm">
          <ZaloIcon className="size-5" /> Zalo
        </a>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-lg border border-line bg-white p-5">
          <h2 className="text-sm font-medium text-ink">Thông tin</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 py-2.5">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <LeadNoteForm id={lead.id} note={lead.note ?? ""} />
      </div>

      {ideas.length > 0 && (
        <section className="mt-5 rounded-lg border border-line bg-white p-5">
          <h2 className="text-sm font-medium text-ink">Bộ sưu tập ý tưởng khách gửi ({ideas.length})</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ideas.map((it, i) => (
              <li key={i} className="overflow-hidden rounded-md border border-line">
                {it.storagePath && (
                  <span className="relative block aspect-[4/3] bg-secondary">
                    <Image src={it.storagePath} alt={it.alt ?? it.title ?? ""} fill sizes="200px" className="object-cover" />
                  </span>
                )}
                <p className="p-2 text-xs">
                  {it.slug ? (
                    <Link href={`/du-an/${it.slug}`} target="_blank" className="hover:underline">
                      {it.title ?? it.slug}
                    </Link>
                  ) : (
                    (it.title ?? "Ảnh")
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {session.profile.role === "admin" && <DeleteLeadButton id={lead.id} name={lead.full_name} />}
    </div>
  );
}
