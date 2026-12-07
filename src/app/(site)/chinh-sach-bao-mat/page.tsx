import type { Metadata } from "next";
import { getContactSettings, isPlaceholder } from "@/lib/site-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Cách MINHAT Design thu thập, sử dụng và bảo vệ thông tin của khách hàng.",
  alternates: { canonical: "/chinh-sach-bao-mat" },
};

export default async function PrivacyPage() {
  const c = await getContactSettings();
  const sections: [string, string[]][] = [
    [
      "Thông tin chúng tôi thu thập",
      [
        "Khi bạn gửi form tư vấn, ước tính chi phí hoặc bộ sưu tập ý tưởng: họ tên, số điện thoại, email (nếu có), nhu cầu, diện tích, ngân sách, lời nhắn và dự án bạn quan tâm.",
        "Khi bạn bình luận: tên, email (không hiển thị công khai) và nội dung bình luận.",
        "Thông tin kỹ thuật cơ bản (địa chỉ IP, loại trình duyệt) để chống spam và thống kê lượt xem ẩn danh.",
      ],
    ],
    [
      "Mục đích sử dụng",
      [
        "Liên hệ tư vấn, gửi báo giá và chăm sóc khách hàng theo yêu cầu của bạn.",
        "Duyệt và hiển thị bình luận; chống spam, lạm dụng.",
        "Cải thiện nội dung website. Chúng tôi không bán hay cho thuê thông tin của bạn.",
      ],
    ],
    [
      "Lưu trữ và bảo vệ",
      [
        "Dữ liệu được lưu trên hệ thống cơ sở dữ liệu có phân quyền; chỉ nhân sự được giao mới xem được thông tin khách hàng.",
        "Bản sao lưu được lưu trong tài khoản Google Drive riêng của doanh nghiệp, không chia sẻ công khai.",
        "Bộ sưu tập ý tưởng và lượt thích chỉ lưu trên trình duyệt của bạn cho đến khi bạn chủ động gửi cho chúng tôi.",
      ],
    ],
    [
      "Quyền của bạn",
      [
        "Bạn có thể yêu cầu xem, sửa hoặc xoá thông tin của mình bất cứ lúc nào bằng cách liên hệ hotline hoặc email bên dưới.",
        "Bạn có thể ngừng nhận liên hệ từ chúng tôi bằng cách báo khi được gọi hoặc nhắn tin.",
      ],
    ],
  ];
  return (
    <div className="container-site py-12 sm:py-16">
      <div className="max-w-prose">
        <p className="eyebrow">Chính sách</p>
        <h1 className="mt-3 text-h1 font-light">Chính sách bảo mật</h1>
        <p className="mt-4 text-ink-muted">MINHAT Design tôn trọng và bảo vệ thông tin cá nhân của khách hàng theo quy định pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.</p>
        {sections.map(([title, items]) => (
          <section key={title} className="mt-10">
            <h2 className="font-heading text-h3 font-normal">{title}</h2>
            <ul className="mt-4 grid list-disc gap-2 pl-5 leading-relaxed text-ink marker:text-walnut-ink">
              {items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-10">
          <h2 className="font-heading text-h3 font-normal">Liên hệ</h2>
          <p className="mt-4 leading-relaxed">
            Hotline / Zalo:{" "}
            <a href={`tel:${c.hotlineTel}`} className="underline underline-offset-4">
              {c.hotline}
            </a>
            {!isPlaceholder(c.email) && (
              <>
                {" "}
                · Email:{" "}
                <a href={`mailto:${c.email}`} className="underline underline-offset-4">
                  {c.email}
                </a>
              </>
            )}
            {!isPlaceholder(c.address) && <> · {c.address}</>}
          </p>
        </section>
      </div>
    </div>
  );
}
