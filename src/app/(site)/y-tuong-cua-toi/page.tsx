import type { Metadata } from "next";
import { getContactSettings } from "@/lib/site-settings";
import { IdeabookView } from "./ideabook-view";

export const metadata: Metadata = {
  title: "Bộ sưu tập ý tưởng của tôi",
  robots: { index: false, follow: true },
  alternates: { canonical: "/y-tuong-cua-toi" },
};

export default async function IdeabookPage() {
  const contact = await getContactSettings();
  return (
    <div className="container-site py-12 sm:py-16">
      <p className="eyebrow">Bộ sưu tập ý tưởng</p>
      <h1 className="mt-3 text-h1 font-light text-ink">Những không gian bạn đã lưu</h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Bấm biểu tượng trái tim trên dự án hoặc ảnh để lưu vào đây (lưu trên trình duyệt này). Gửi cả bộ sưu tập cho kiến trúc sư để được tư vấn sát ý bạn hơn.
      </p>
      <IdeabookView hotline={contact.hotline} hotlineTel={contact.hotlineTel} />
    </div>
  );
}
