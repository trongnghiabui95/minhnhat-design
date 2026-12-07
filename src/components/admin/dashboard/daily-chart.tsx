"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyPoint } from "@/lib/data/admin-dashboard";
import { formatNumber } from "@/lib/format";

const fmtDay = (day: string) => {
  const [, m, d] = day.split("-");
  return `${d}/${m}`;
};

/**
 * Biểu đồ đường 30 ngày, một chuỗi số liệu (tiêu đề nêu tên chuỗi nên không cần chú giải).
 * Đường 2px, vùng tô nhạt 10%, lưới mảnh, tooltip khi rê chuột; có bảng số liệu bên dưới.
 */
export function DailyChart({
  title,
  unit,
  data,
  color,
}: {
  title: string;
  unit: string;
  data: DailyPoint[];
  color: string;
}) {
  const total = data.reduce((s, p) => s + p.value, 0);
  const id = `grad-${title.replace(/\W/g, "")}`;
  return (
    <figure className="rounded-lg border border-line bg-white p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-ink">{title}</span>
        <span className="text-sm text-ink-muted">
          Tổng 30 ngày: <span className="font-medium text-ink tabular-nums">{formatNumber(total)}</span>
        </span>
      </figcaption>
      <div className="mt-4 h-56" role="img" aria-label={`${title}: tổng ${formatNumber(total)} ${unit} trong 30 ngày`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.12} />
                <stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#ece8e1" strokeWidth={1} />
            <XAxis
              dataKey="day"
              tickFormatter={fmtDay}
              tick={{ fontSize: 11, fill: "#5e5852" }}
              axisLine={{ stroke: "#ddd8d1" }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#5e5852" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => formatNumber(v)}
              width={44}
            />
            <Tooltip
              cursor={{ stroke: "#b8b2ac", strokeWidth: 1 }}
              contentStyle={{ borderRadius: 4, border: "1px solid #ddd8d1", fontSize: 12 }}
              labelFormatter={(d) => `Ngày ${fmtDay(String(d))}`}
              formatter={(v) => [`${formatNumber(Number(v))} ${unit}`, title]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={`url(#${id})`}
              activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2, fill: color }}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-ink-muted hover:text-ink">Xem dạng bảng</summary>
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-ink-muted">
                <th className="py-1 font-normal">Ngày</th>
                <th className="py-1 text-right font-normal">{unit}</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((p) => (
                <tr key={p.day} className="border-t border-line">
                  <td className="py-1">{fmtDay(p.day)}</td>
                  <td className="py-1 text-right tabular-nums">{formatNumber(p.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
