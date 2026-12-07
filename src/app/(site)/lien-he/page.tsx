import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LeadForm } from "@/components/forms/lead-form";
import { ZaloIcon } from "@/components/brand/social-icons";
import { getContactSettings, isPlaceholder } from "@/lib/site-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Liên hệ tư vấn thiết kế",
  description: "Gửi yêu cầu tư vấn thiết kế nội thất, kiến trúc, thi công trọn gói. Hotline / Zalo 093 266 27 06.",
  alternates: { canonical: "/lien-he" },
};

export default async function ContactPage() {
  const c = await getContactSettings();
  const showAddress = !isPlaceholder(c.address);
  const showEmail = !isPlaceholder(c.email);
  return (
    <div className="container-site grid gap-14 py-12 sm:py-16 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <p className="eyebrow">Liên hệ</p>
        <h1 className="mt-3 text-h1 font-light text-ink">Bắt đầu với một cuộc trò chuyện</h1>
        <p className="mt-4 max-w-xl text-ink-muted">Để lại thông tin, kiến trúc sư sẽ gọi lại trong giờ làm việc để tư vấn miễn phí về phong cách, công năng và ngân sách.</p>
        <div className="mt-10">
          <LeadForm
            idPrefix="contact"
            source="contact"
            fields={["email", "need", "buildingType", "area", "budget", "timeline", "message"]}
            hotline={c.hotline}
            hotlineTel={c.hotlineTel}
          />
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="bg-charcoal p-8 text-silver-light sm:p-10">
          <h2 className="font-heading text-xs font-medium tracking-brand text-cream uppercase">Thông tin liên hệ</h2>
          <ul className="mt-6 grid gap-5 text-sm">
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
              <span>
                Hotline / Zalo
                <a href={`tel:${c.hotlineTel}`} className="mt-1 block font-heading text-2xl font-light tracking-wide text-cream">
                  {c.hotline}
                </a>
              </span>
            </li>
            <li className="flex gap-3">
              <ZaloIcon className="size-5 shrink-0 text-silver" />
              <a href={c.zaloUrl} target="_blank" rel="noopener noreferrer" className="text-cream underline-offset-4 hover:underline">
                Chat qua Zalo
              </a>
            </li>
            {showEmail && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
                <a href={`mailto:${c.email}`} className="text-cream">
                  {c.email}
                </a>
              </li>
            )}
            {showAddress && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
                <span className="text-cream">{c.address}</span>
              </li>
            )}
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-silver" strokeWidth={1.25} aria-hidden />
              <span>{c.workingHours}</span>
            </li>
          </ul>
        </div>
        {c.mapEmbedUrl && (
          <iframe
            src={c.mapEmbedUrl}
            title="Bản đồ văn phòng MINHAT Design"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-6 aspect-[4/3] w-full border-0"
          />
        )}
      </aside>
    </div>
  );
}
