"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, Home, Hotel, Store } from "lucide-react";
import { LeadForm } from "@/components/forms/lead-form";
import type { EstimateLevel } from "@/lib/site-settings";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";

const HOUSE_TYPES = [
  { key: "Căn hộ chung cư", icon: Building2 },
  { key: "Nhà phố", icon: Home },
  { key: "Biệt thự", icon: Hotel },
  { key: "Văn phòng / cửa hàng", icon: Store },
];

const STEPS = ["Loại nhà", "Diện tích", "Phong cách", "Mức hoàn thiện"];

/** Làm tròn ra triệu đồng, hiển thị "450 triệu" hoặc "1,2 tỷ". */
function money(vnd: number) {
  const m = Math.round(vnd / 1_000_000);
  if (m >= 1000) return `${formatNumber(Math.round(m / 100) / 10)} tỷ`;
  return `${formatNumber(m)} triệu`;
}

/** Wizard 4 bước: khoảng giá = m² × đơn giá (±10%) của mức hoàn thiện. */
export function Estimator({
  levels,
  styles,
  hotline,
  hotlineTel,
}: {
  levels: EstimateLevel[];
  styles: { slug: string; name: string; imageUrl: string | null }[];
  hotline: string;
  hotlineTel: string;
}) {
  const [step, setStep] = useState(0);
  const [house, setHouse] = useState<string | null>(null);
  const [area, setArea] = useState("80");
  const [style, setStyle] = useState<string | null>(null);
  const [level, setLevel] = useState<EstimateLevel["key"] | null>(null);

  const areaNum = Number(area.replace(",", "."));
  const areaOk = Number.isFinite(areaNum) && areaNum >= 10 && areaNum <= 5000;
  const lv = levels.find((l) => l.key === level);
  const total = lv && areaOk ? areaNum * lv.pricePerM2 : 0;
  const range = total ? [total * 0.9, total * 1.1] : null;
  const styleName = styles.find((s) => s.slug === style)?.name ?? "Chưa chọn";
  const canNext = [!!house, areaOk, true, !!level][step];
  const done = step === 4;

  const choice = (active: boolean) =>
    cn(
      "relative flex items-center gap-3 border bg-white p-4 text-left transition-colors hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal",
      active ? "border-charcoal ring-1 ring-charcoal" : "border-line",
    );

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <ol className="flex gap-2" aria-label="Các bước">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <div className={cn("h-0.5", i <= Math.min(step, 3) ? "bg-charcoal" : "bg-line")} />
              <p className={cn("mt-2 text-xs", i === step ? "text-ink" : "text-ink-muted")} aria-current={i === step ? "step" : undefined}>
                {i + 1}. {s}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 min-h-72" aria-live="polite">
          {step === 0 && (
            <fieldset>
              <legend className="font-heading text-h3 font-light">Bạn đang có loại nhà nào?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {HOUSE_TYPES.map(({ key, icon: Icon }) => (
                  <button key={key} type="button" aria-pressed={house === key} onClick={() => setHouse(key)} className={choice(house === key)}>
                    <Icon className="size-6 text-walnut-ink" strokeWidth={1.25} aria-hidden />
                    {key}
                    {house === key && <Check className="ml-auto size-4" aria-hidden />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <div>
              <label htmlFor="est-area" className="font-heading text-h3 font-light">
                Diện tích cần thiết kế khoảng bao nhiêu m²?
              </label>
              <div className="mt-6 flex items-center gap-3">
                <input
                  id="est-area"
                  inputMode="decimal"
                  value={area}
                  onChange={(e) => setArea(e.target.value.replace(/[^\d.,]/g, ""))}
                  className="h-14 w-40 rounded-xs border border-line bg-white px-4 text-2xl outline-none focus:border-charcoal"
                  aria-describedby="est-area-hint"
                />
                <span className="text-lg">m²</span>
              </div>
              <input type="range" min={20} max={600} step={5} value={areaOk ? Math.min(600, areaNum) : 80} onChange={(e) => setArea(e.target.value)} aria-label="Kéo chọn diện tích" className="mt-6 w-full max-w-md accent-charcoal" />
              <p id="est-area-hint" className="mt-2 text-sm text-ink-muted">
                {areaOk ? "Tổng diện tích sàn cần thiết kế, thi công." : "Nhập từ 10 đến 5.000 m²."}
              </p>
            </div>
          )}

          {step === 2 && (
            <fieldset>
              <legend className="font-heading text-h3 font-light">Bạn thích phong cách nào? (tuỳ chọn)</legend>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {styles.map((s) => (
                  <button key={s.slug} type="button" aria-pressed={style === s.slug} onClick={() => setStyle(style === s.slug ? null : s.slug)} className={cn(choice(style === s.slug), "flex-col items-stretch p-2")}>
                    <span className="relative block aspect-[4/3] overflow-hidden bg-cream-dark">
                      {s.imageUrl && <Image src={s.imageUrl} alt="" fill sizes="200px" className="object-cover" />}
                    </span>
                    <span className="px-1 py-1 text-sm">{s.name}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset>
              <legend className="font-heading text-h3 font-light">Mức hoàn thiện mong muốn?</legend>
              <div className="mt-6 grid gap-3">
                {levels.map((l) => (
                  <button key={l.key} type="button" aria-pressed={level === l.key} onClick={() => setLevel(l.key)} className={cn(choice(level === l.key), "justify-between")}>
                    <span>
                      <span className="block font-medium text-ink">{l.label}</span>
                      <span className="text-sm text-ink-muted">khoảng {formatNumber(Math.round(l.pricePerM2 / 1000) * 1000)} đ/m²</span>
                    </span>
                    {level === l.key && <Check className="size-4" aria-hidden />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {done && range && (
            <div>
              <p className="eyebrow">Chi phí tham khảo</p>
              <p className="mt-3 font-heading text-display font-light text-ink">
                {money(range[0])} – {money(range[1])}
              </p>
              <p className="mt-3 max-w-xl text-sm text-ink-muted">
                Đây là <strong>giá tham khảo</strong> = {formatNumber(areaNum)} m² × {formatNumber(lv!.pricePerM2)} đ/m² (±10%). Chi phí thực tế phụ thuộc hiện trạng, vật liệu và hạng mục cụ thể.
              </p>
              <div className="mt-10 bg-cream-dark p-6 sm:p-8">
                <h2 className="font-heading text-h3 font-light">Nhận báo giá chi tiết miễn phí</h2>
                <p className="mt-2 text-sm text-ink-muted">Để lại số điện thoại, kiến trúc sư sẽ gọi lại và gửi báo giá theo hạng mục.</p>
                <div className="mt-6">
                  <LeadForm
                    idPrefix="estimate"
                    source="estimator"
                    fields={["email", "message"]}
                    estimate={`${house} · ${formatNumber(areaNum)} m² · ${styleName} · ${lv!.label} · ${money(range[0])} – ${money(range[1])}`}
                    hotline={hotline}
                    hotlineTel={hotlineTel}
                    submitLabel="Nhận báo giá chi tiết"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {!done && (
          <div className="mt-10 flex gap-3">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="inline-flex h-12 items-center gap-2 rounded-xs border border-charcoal px-5 text-sm">
                <ArrowLeft className="size-4" aria-hidden /> Quay lại
              </button>
            )}
            <button
              type="button"
              disabled={!canNext}
              onClick={() => {
                if (step === 3) track("use_estimator", { house: house ?? "", area: areaNum, level: level ?? "" });
                setStep(step + 1);
              }}
              className="inline-flex h-12 items-center gap-2 rounded-xs bg-charcoal px-6 font-heading text-xs tracking-brand-tight text-cream uppercase disabled:opacity-40"
            >
              {step === 3 ? "Xem kết quả" : "Tiếp tục"} <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        )}
        {done && (
          <button type="button" onClick={() => setStep(0)} className="mt-8 text-sm text-ink-muted underline underline-offset-4">
            Ước tính lại
          </button>
        )}
      </div>

      <aside className="h-fit border border-line bg-white p-6" aria-label="Lựa chọn của bạn">
        <h2 className="font-heading text-xs font-medium tracking-brand uppercase">Lựa chọn của bạn</h2>
        <dl className="mt-5 grid gap-3 text-sm">
          {[
            ["Loại nhà", house ?? "—"],
            ["Diện tích", areaOk ? `${formatNumber(areaNum)} m²` : "—"],
            ["Phong cách", styleName],
            ["Hoàn thiện", lv?.label ?? "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-line pb-3">
              <dt className="text-ink-muted">{k}</dt>
              <dd className="text-right text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-ink-muted">Giá tham khảo, chưa gồm thiết bị điện tử và đồ trang trí rời.</p>
      </aside>
    </div>
  );
}
