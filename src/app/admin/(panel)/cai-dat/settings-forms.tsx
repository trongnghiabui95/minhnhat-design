"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { ImageUp, Loader2, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { FormField, inputClass } from "@/components/admin/form-field";
import { processAndUpload, validateImageFile, ACCEPT_ATTR } from "@/lib/upload/process-image";
import { formatNumber } from "@/lib/format";
import type { SettingKey } from "@/lib/validation/settings";
import { cn } from "@/lib/utils";
import { saveSettingAction, sendTestTelegramAction } from "./actions";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const s = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

function Section({
  id,
  title,
  description,
  settingKey,
  getValue,
  children,
  extra,
}: {
  id: string;
  title: string;
  description?: string;
  settingKey: SettingKey;
  getValue: () => unknown;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 rounded-lg border border-line bg-white p-5 sm:p-6">
      <h2 id={`${id}-title`} className="font-medium text-ink">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      <form
        className="mt-5 grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await saveSettingAction(settingKey, getValue());
            if (r.ok) toast.success(`${title}: ${r.message}`);
            else toast.error(r.message);
          });
        }}
      >
        {children}
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" />} Lưu
          </button>
          {extra}
        </div>
      </form>
    </section>
  );
}

function ListInput({ label, values, onChange, placeholder, hint }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder: string; hint?: string }) {
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium text-ink">{label}</span>
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
      {values.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input aria-label={`${label} ${i + 1}`} value={v} onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))} placeholder={placeholder} className={inputClass} />
          <button type="button" aria-label="Bỏ" onClick={() => onChange(values.filter((_, j) => j !== i))} className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-input text-ink-muted hover:text-destructive">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...values, ""])} className="inline-flex h-9 w-fit items-center gap-1 rounded-md border border-dashed border-input px-3 text-sm">
        <Plus className="size-4" /> Thêm
      </button>
    </div>
  );
}

const NAV = [
  ["cong-ty", "Công ty"],
  ["lien-he", "Liên hệ"],
  ["thong-bao", "Thông báo"],
  ["trang-chu", "Banner trang chủ"],
  ["so-lieu", "Số liệu"],
  ["quy-trinh", "Quy trình"],
  ["cam-nhan", "Cảm nhận"],
  ["doi-tac", "Đối tác"],
  ["don-gia", "Đơn giá"],
  ["dong-dau", "Đóng dấu ảnh"],
];

export function SettingsForms({
  settings,
  projects,
  telegramReady,
}: {
  settings: Record<string, unknown>;
  projects: { slug: string; title: string }[];
  telegramReady: boolean;
}) {
  const c0 = obj(settings.company);
  const [company, setCompany] = useState({
    name: s(c0.name) || "MINHAT Design",
    tagline: s(c0.tagline),
    owner: s(c0.owner),
    address: s(c0.address).startsWith("[") ? "" : s(c0.address),
    email: s(c0.email).startsWith("[") ? "" : s(c0.email),
    working_hours: s(c0.working_hours),
    map_embed_url: s(c0.map_embed_url),
  });
  const ct0 = obj(settings.contact);
  const [contact, setContact] = useState({
    hotline: s(ct0.hotline),
    zalo_url: s(ct0.zalo_url),
    facebook_url: s(ct0.facebook_url),
    messenger_url: s(ct0.messenger_url),
  });
  const n0 = obj(settings.notifications);
  const [emails, setEmails] = useState<string[]>(arr<string>(n0.emails));
  const [chatIds, setChatIds] = useState<string[]>(arr<string>(n0.telegram_chat_ids));
  const h0 = obj(settings.home_hero);
  const [hero, setHero] = useState({ title: s(h0.title), subtitle: s(h0.subtitle), project_slug: s(h0.project_slug), video_url: s(h0.video_url) });
  const st0 = obj(settings.stats);
  const [stats, setStats] = useState({
    years_experience: s(st0.years_experience),
    projects_completed: s(st0.projects_completed),
    area_designed_m2: s(st0.area_designed_m2),
    satisfaction_percent: s(st0.satisfaction_percent),
  });
  const [steps, setSteps] = useState(arr<Obj>(settings.process_steps).map((x) => ({ title: s(x.title), description: s(x.description) })));
  const [testimonials, setTestimonials] = useState(
    arr<Obj>(settings.testimonials).map((x) => ({ name: s(x.name), project: s(x.project), content: s(x.content), rating: s(x.rating) || "5" })),
  );
  const [partners, setPartners] = useState(arr<Obj>(settings.partners).map((x) => ({ name: s(x.name), logo_url: s(x.logo_url), url: s(x.url) })));
  const [uploadingPartner, setUploadingPartner] = useState<number | null>(null);
  const lv = obj(obj(settings.estimate_prices).levels);
  const level = (k: string, label: string) => ({ label: s(obj(lv[k]).label) || label, price_per_m2: s(obj(lv[k]).price_per_m2) });
  const [prices, setPrices] = useState({ basic: level("basic", "Cơ bản"), standard: level("standard", "Khá"), premium: level("premium", "Cao cấp") });
  const [watermark, setWatermark] = useState(Boolean(obj(settings.watermark).enabled));
  const [testing, startTest] = useTransition();

  const field = (id: string, label: string, value: string, onChange: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <FormField id={id} label={label} hint={hint}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} {...props} />
    </FormField>
  );
  const cleanList = (l: string[]) => l.map((x) => x.trim()).filter(Boolean);

  return (
    <div className="grid gap-5 lg:grid-cols-[12rem_1fr]">
      <nav aria-label="Mục cài đặt" className="hidden lg:block">
        <ul className="sticky top-20 grid gap-0.5 text-sm">
          {NAV.map(([id, l]) => (
            <li key={id}>
              <a href={`#${id}`} className="block rounded px-3 py-1.5 text-ink-muted hover:bg-white hover:text-ink">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid max-w-3xl gap-5">
        <Section id="cong-ty" title="Thông tin công ty" settingKey="company" getValue={() => company}>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("c-name", "Tên hiển thị", company.name, (v) => setCompany({ ...company, name: v }))}
            {field("c-tagline", "Khẩu hiệu", company.tagline, (v) => setCompany({ ...company, tagline: v }))}
            {field("c-owner", "Chủ sở hữu", company.owner, (v) => setCompany({ ...company, owner: v }))}
            {field("c-email", "Email liên hệ", company.email, (v) => setCompany({ ...company, email: v }), { type: "email" })}
          </div>
          {field("c-address", "Địa chỉ văn phòng", company.address, (v) => setCompany({ ...company, address: v }), { placeholder: "Số nhà, đường, phường, quận, thành phố" })}
          {field("c-hours", "Giờ làm việc", company.working_hours, (v) => setCompany({ ...company, working_hours: v }))}
          {field("c-map", "Link nhúng bản đồ (Google Maps)", company.map_embed_url, (v) => setCompany({ ...company, map_embed_url: v }), { placeholder: "https://www.google.com/maps/embed?pb=…" }, "Google Maps → Chia sẻ → Nhúng bản đồ → copy phần src=\"…\"")}
        </Section>

        <Section id="lien-he" title="Liên hệ" description="Dùng cho nút Gọi / Zalo / Messenger và footer." settingKey="contact" getValue={() => contact}>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("ct-hotline", "Hotline / Zalo", contact.hotline, (v) => setContact({ ...contact, hotline: v }), { placeholder: "093 266 27 06", inputMode: "tel" })}
            {field("ct-zalo", "Link Zalo", contact.zalo_url, (v) => setContact({ ...contact, zalo_url: v }), { placeholder: "https://zalo.me/0932662706" })}
            {field("ct-fb", "Facebook", contact.facebook_url, (v) => setContact({ ...contact, facebook_url: v }))}
            {field("ct-mess", "Messenger", contact.messenger_url, (v) => setContact({ ...contact, messenger_url: v }))}
          </div>
        </Section>

        <Section
          id="thong-bao"
          title="Nhận thông báo khách mới"
          description="Khi có khách gửi form, website gửi email (Gmail) và tin Telegram tới danh sách dưới đây. Chỉ admin thấy mục này."
          settingKey="notifications"
          getValue={() => ({ emails: cleanList(emails), telegram_chat_ids: cleanList(chatIds) })}
          extra={
            <button
              type="button"
              disabled={testing}
              onClick={() =>
                startTest(async () => {
                  const r = await sendTestTelegramAction(cleanList(chatIds));
                  if (r.ok) toast.success(r.message);
                  else toast.error(r.message);
                })
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-input px-3 text-sm"
            >
              {testing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Gửi tin thử Telegram
            </button>
          }
        >
          <ListInput label="Email nhận thông báo" values={emails} onChange={setEmails} placeholder="ten@gmail.com" />
          <ListInput
            label="Telegram chat ID nhận thông báo"
            values={chatIds}
            onChange={setChatIds}
            placeholder="123456789"
            hint="Nhắn /start cho bot của website, rồi mở @userinfobot để biết chat ID của bạn. Nhóm Telegram có ID bắt đầu bằng dấu trừ."
          />
          {!telegramReady && <p className="text-sm text-amber-800">Chưa cấu hình bot Telegram (biến TELEGRAM_BOT_TOKEN trên Netlify).</p>}
        </Section>

        <Section id="trang-chu" title="Banner trang chủ" settingKey="home_hero" getValue={() => hero}>
          {field("h-title", "Tiêu đề lớn", hero.title, (v) => setHero({ ...hero, title: v }))}
          {field("h-sub", "Dòng phụ", hero.subtitle, (v) => setHero({ ...hero, subtitle: v }))}
          <FormField id="h-project" label="Ảnh nền lấy từ dự án" hint="Để trống: dùng dự án nổi bật mới nhất.">
            <select id="h-project" value={hero.project_slug} onChange={(e) => setHero({ ...hero, project_slug: e.target.value })} className={inputClass}>
              <option value="">— Tự động —</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
          </FormField>
          {field("h-video", "Video nền (tuỳ chọn, file .mp4)", hero.video_url, (v) => setHero({ ...hero, video_url: v }), { placeholder: "https://…/video.mp4" })}
        </Section>

        <Section id="so-lieu" title="Số liệu uy tín" description="Hiện ở trang chủ, đếm tăng khi cuộn tới." settingKey="stats" getValue={() => stats}>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("s-years", "Số năm kinh nghiệm", stats.years_experience, (v) => setStats({ ...stats, years_experience: v }), { inputMode: "numeric" })}
            {field("s-projects", "Số công trình", stats.projects_completed, (v) => setStats({ ...stats, projects_completed: v }), { inputMode: "numeric" })}
            {field("s-area", "Tổng m² đã thiết kế", stats.area_designed_m2, (v) => setStats({ ...stats, area_designed_m2: v }), { inputMode: "numeric" })}
            {field("s-sat", "Tỉ lệ hài lòng (%)", stats.satisfaction_percent, (v) => setStats({ ...stats, satisfaction_percent: v }), { inputMode: "numeric" })}
          </div>
        </Section>

        <Section id="quy-trinh" title="Quy trình làm việc" settingKey="process_steps" getValue={() => steps}>
          {steps.map((st, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-[2rem_12rem_1fr_auto] sm:items-start">
              <span className="pt-2 text-sm text-walnut-ink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <input aria-label={`Tên bước ${i + 1}`} value={st.title} onChange={(e) => setSteps(steps.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={inputClass} />
              <textarea aria-label={`Mô tả bước ${i + 1}`} rows={2} value={st.description} onChange={(e) => setSteps(steps.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} className={cn(inputClass, "h-auto py-2")} />
              <button type="button" aria-label="Xoá bước" onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center rounded-md border border-input text-ink-muted hover:text-destructive">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setSteps([...steps, { title: "", description: "" }])} className="inline-flex h-9 w-fit items-center gap-1 rounded-md border border-dashed border-input px-3 text-sm">
            <Plus className="size-4" /> Thêm bước
          </button>
        </Section>

        <Section id="cam-nhan" title="Cảm nhận khách hàng" description="Chỉ đăng cảm nhận thật, có sự đồng ý của khách." settingKey="testimonials" getValue={() => testimonials}>
          {testimonials.map((t, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-line p-3">
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_6rem_auto]">
                <input aria-label="Tên khách" placeholder="Tên khách" value={t.name} onChange={(e) => setTestimonials(testimonials.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className={inputClass} />
                <input aria-label="Dự án" placeholder="Dự án" value={t.project} onChange={(e) => setTestimonials(testimonials.map((x, j) => (j === i ? { ...x, project: e.target.value } : x)))} className={inputClass} />
                <select aria-label="Số sao" value={t.rating} onChange={(e) => setTestimonials(testimonials.map((x, j) => (j === i ? { ...x, rating: e.target.value } : x)))} className={inputClass}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} sao
                    </option>
                  ))}
                </select>
                <button type="button" aria-label="Xoá cảm nhận" onClick={() => setTestimonials(testimonials.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center rounded-md border border-input text-ink-muted hover:text-destructive">
                  <Trash2 className="size-4" />
                </button>
              </div>
              <textarea aria-label="Nội dung" rows={2} placeholder="Nội dung cảm nhận" value={t.content} onChange={(e) => setTestimonials(testimonials.map((x, j) => (j === i ? { ...x, content: e.target.value } : x)))} className={cn(inputClass, "h-auto py-2")} />
            </div>
          ))}
          <button type="button" onClick={() => setTestimonials([...testimonials, { name: "", project: "", content: "", rating: "5" }])} className="inline-flex h-9 w-fit items-center gap-1 rounded-md border border-dashed border-input px-3 text-sm">
            <Plus className="size-4" /> Thêm cảm nhận
          </button>
        </Section>

        <Section id="doi-tac" title="Logo đối tác" settingKey="partners" getValue={() => partners}>
          {partners.map((p, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-[5rem_1fr_1fr_auto] sm:items-center">
              <label className="relative flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded border border-dashed border-input bg-secondary/50" title="Tải logo">
                {uploadingPartner === i ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : p.logo_url ? (
                  <Image src={p.logo_url} alt={p.name} fill sizes="80px" className="object-contain p-1" />
                ) : (
                  <ImageUp className="size-4 text-ink-muted" />
                )}
                <input
                  type="file"
                  accept={ACCEPT_ATTR}
                  className="sr-only"
                  aria-label={`Tải logo ${p.name || i + 1}`}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    const err = validateImageFile(f);
                    if (err) return void toast.error(err);
                    setUploadingPartner(i);
                    try {
                      const up = await processAndUpload(f, "partners");
                      setPartners((ps) => ps.map((x, j) => (j === i ? { ...x, logo_url: up.storagePath } : x)));
                    } catch (er) {
                      toast.error(er instanceof Error ? er.message : "Tải logo thất bại");
                    } finally {
                      setUploadingPartner(null);
                    }
                  }}
                />
              </label>
              <input aria-label="Tên đối tác" placeholder="Tên đối tác" value={p.name} onChange={(e) => setPartners(partners.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className={inputClass} />
              <input aria-label="Website đối tác" placeholder="https://… (tuỳ chọn)" value={p.url} onChange={(e) => setPartners(partners.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} className={inputClass} />
              <button type="button" aria-label="Xoá đối tác" onClick={() => setPartners(partners.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center rounded-md border border-input text-ink-muted hover:text-destructive">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setPartners([...partners, { name: "", logo_url: "", url: "" }])} className="inline-flex h-9 w-fit items-center gap-1 rounded-md border border-dashed border-input px-3 text-sm">
            <Plus className="size-4" /> Thêm đối tác
          </button>
        </Section>

        <Section
          id="don-gia"
          title="Đơn giá ước tính"
          description="Dùng cho trang Ước tính chi phí: khoảng giá = m² × đơn giá (giá tham khảo)."
          settingKey="estimate_prices"
          getValue={() => ({ unit: "VND/m2", levels: prices })}
        >
          {(["basic", "standard", "premium"] as const).map((k) => (
            <div key={k} className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:items-center">
              <input aria-label={`Tên mức ${k}`} value={prices[k].label} onChange={(e) => setPrices({ ...prices, [k]: { ...prices[k], label: e.target.value } })} className={inputClass} />
              <div className="flex items-center gap-2">
                <input
                  aria-label={`Đơn giá mức ${prices[k].label}`}
                  inputMode="numeric"
                  value={prices[k].price_per_m2}
                  onChange={(e) => setPrices({ ...prices, [k]: { ...prices[k], price_per_m2: e.target.value.replace(/\D/g, "") } })}
                  className={inputClass}
                />
                <span className="shrink-0 text-sm text-ink-muted">đ/m² {prices[k].price_per_m2 && `(${formatNumber(Number(prices[k].price_per_m2))})`}</span>
              </div>
            </div>
          ))}
        </Section>

        <Section id="dong-dau" title="Đóng dấu logo lên ảnh" description="Hiện logo MINHAT mờ ở góc ảnh dự án trên trang khách." settingKey="watermark" getValue={() => ({ enabled: watermark })}>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={watermark} onCheckedChange={setWatermark} aria-label="Bật đóng dấu ảnh" />
            {watermark ? "Đang bật" : "Đang tắt"}
          </label>
        </Section>
      </div>
    </div>
  );
}
