/** Ngày theo giờ Việt Nam dạng YYYY-MM-DD. */
export function vnDay(date: Date | string | number = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(date));
}

/** Danh sách n ngày gần nhất (cũ → mới) theo giờ Việt Nam. */
export function lastNDays(n: number, now = new Date()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) days.push(vnDay(now.getTime() - i * 86_400_000));
  return days;
}

/** 00:00 thứ Hai tuần này theo giờ Việt Nam, dạng ISO (UTC). */
export function startOfWeekVn(now = new Date()): string {
  const today = vnDay(now);
  const [y, m, d] = today.split("-").map(Number);
  const local = new Date(Date.UTC(y, m - 1, d));
  const dow = (local.getUTCDay() + 6) % 7; // 0 = thứ Hai
  local.setUTCDate(local.getUTCDate() - dow);
  // 00:00 giờ VN = 17:00 UTC hôm trước
  return new Date(local.getTime() - 7 * 3_600_000).toISOString();
}

const dtf = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
/** 07/12/2026 14:05 */
export function formatDateTime(value: string | Date): string {
  return dtf.format(new Date(value));
}

/** "5 phút trước", "2 giờ trước", "3 ngày trước" */
export function timeAgo(value: string | Date, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));
  if (s < 60) return "vừa xong";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} ngày trước`;
  return formatDateTime(value).split(" ")[0];
}
