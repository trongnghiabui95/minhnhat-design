import type { Metadata } from "next";
import { getProjectFacets } from "@/lib/data/projects";
import { getContactSettings, getEstimatePrices } from "@/lib/site-settings";
import { Estimator } from "./estimator";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Ước tính chi phí thiết kế & thi công",
  description: "Ước tính nhanh chi phí thiết kế, thi công nội thất theo diện tích, phong cách và mức hoàn thiện. Giá tham khảo, nhận báo giá chi tiết miễn phí.",
  alternates: { canonical: "/uoc-tinh-chi-phi" },
};

export default async function EstimatorPage() {
  const [levels, facets, contact] = await Promise.all([getEstimatePrices(), getProjectFacets(), getContactSettings()]);
  return (
    <div className="container-site py-12 sm:py-16">
      <p className="eyebrow">Ước tính chi phí</p>
      <h1 className="mt-3 text-h1 font-light text-ink">Ngôi nhà của bạn tốn khoảng bao nhiêu?</h1>
      <p className="mt-3 max-w-2xl text-ink-muted">4 bước, chưa đến 1 phút. Kết quả là giá tham khảo; báo giá chính xác cần khảo sát thực tế.</p>
      <Estimator levels={levels} styles={facets.styles.map((s) => ({ slug: s.slug, name: s.name, imageUrl: s.imageUrl }))} hotline={contact.hotline} hotlineTel={contact.hotlineTel} />
    </div>
  );
}
