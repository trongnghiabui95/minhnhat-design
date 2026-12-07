// Netlify Scheduled Function: 02:00 giờ Việt Nam (19:00 UTC) xuất Excel sao lưu lên Google Drive
// và kiểm tra hạn mức gói Free.
const handler = async () => {
  const base = process.env.URL;
  if (!base || !process.env.CRON_SECRET) return new Response("Thiếu URL hoặc CRON_SECRET", { status: 200 });
  const res = await fetch(`${base}/api/cron/sao-luu`, { method: "POST", headers: { "x-cron-secret": process.env.CRON_SECRET } });
  return new Response(await res.text(), { status: 200 });
};

export default handler;

export const config = { schedule: "0 19 * * *" };
