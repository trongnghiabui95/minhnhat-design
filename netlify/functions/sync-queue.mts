// Netlify Scheduled Function (gói Free): mỗi giờ gọi API xử lý hàng đợi đồng bộ Drive + thông báo gửi lại.
// Việc đồng bộ thường được chạy ngay sau mỗi thao tác admin (runAction → after), lịch này chỉ dọn việc sót
// (bình luận/like của khách, việc chờ thử lại). Chạy mỗi phút tốn khoảng 100 credits/tháng nên không dùng.
// Cần biến môi trường CRON_SECRET (giống trên website). URL do Netlify tự gán.
const handler = async () => {
  const base = process.env.URL;
  if (!base || !process.env.CRON_SECRET) return new Response("Thiếu URL hoặc CRON_SECRET", { status: 200 });
  const res = await fetch(`${base}/api/cron/hang-doi`, { method: "POST", headers: { "x-cron-secret": process.env.CRON_SECRET } });
  return new Response(await res.text(), { status: 200 });
};

export default handler;

export const config = { schedule: "@hourly" };
