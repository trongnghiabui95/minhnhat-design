"use client";

import { useEffect, useState } from "react";

/** Thanh trượt 2 đầu (diện tích từ – đến), dùng 2 input range nên dùng được bằng bàn phím. */
export function RangeSlider({
  min,
  max,
  step = 10,
  value,
  onCommit,
  format = (v) => String(v),
  labels = ["Từ", "Đến"],
}: {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onCommit: (v: [number, number]) => void;
  format?: (v: number) => string;
  labels?: [string, string];
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const pct = (x: number) => ((x - min) / (max - min)) * 100;
  const commit = () => onCommit(v);
  const thumb =
    "pointer-events-none absolute inset-x-0 top-1/2 h-0 w-full -translate-y-1/2 appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-charcoal [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-charcoal [&::-webkit-slider-thumb]:bg-white focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-walnut";
  return (
    <div className="px-1">
      <div className="mb-4 flex justify-between text-sm text-ink">
        <span>{format(v[0])}</span>
        <span>{v[1] >= max ? `${format(max)}+` : format(v[1])}</span>
      </div>
      <div className="relative h-5">
        <div className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-line" />
        <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-charcoal" style={{ left: `${pct(v[0])}%`, right: `${100 - pct(v[1])}%` }} />
        <input
          type="range"
          aria-label={labels[0]}
          min={min}
          max={max}
          step={step}
          value={v[0]}
          onChange={(e) => setV([Math.min(Number(e.target.value), v[1] - step), v[1]])}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
          className={thumb}
        />
        <input
          type="range"
          aria-label={labels[1]}
          min={min}
          max={max}
          step={step}
          value={v[1]}
          onChange={(e) => setV([v[0], Math.max(Number(e.target.value), v[0] + step)])}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
          className={thumb}
        />
      </div>
    </div>
  );
}
