// Netlify Scheduled Function (gói Free): mỗi phút gọi API xử lý hàng đợi đồng bộ Drive + thông báo.
// Cần biến môi trường CRON_SECRET (giống trên website). URL do Netlify tự gán.
const handler = async () => {
  const base = process.env.URL;
  if (!base || !process.env.CRON_SECRET) return new Response("Thiếu URL hoặc CRON_SECRET", { status: 200 });
  const res = await fetch(`${base}/api/cron/hang-doi`, { method: "POST", headers: { "x-cron-secret": process.env.CRON_SECRET } });
  return new Response(await res.text(), { status: 200 });
};

export default handler;

export const config = { schedule: "* * * * *" };
