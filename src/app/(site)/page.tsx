import type { Metadata } from "next";
import { BeforeAfter } from "@/components/home/before-after";
import { CtaSection } from "@/components/home/cta-section";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { Hero } from "@/components/home/hero";
import { ProcessSteps } from "@/components/home/process-steps";
import { StatsCounter } from "@/components/home/stats-counter";
import { StylePicker } from "@/components/home/style-picker";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { getHomeData } from "@/lib/data/home";
import { getContactSettings, isPlaceholder } from "@/lib/site-settings";
import { JsonLd } from "@/components/seo/json-ld";
import { siteUrl } from "@/lib/env";

// ISR: tạo lại tối đa mỗi giờ; admin sửa thì revalidateTag("projects" | "categories" | "site-settings").
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "MINHAT Design – Thiết Kế & Thi Công nội thất, kiến trúc" },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [data, contact] = await Promise.all([getHomeData(), getContactSettings()]);
  const org = {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    name: contact.companyName,
    slogan: contact.tagline,
    url: siteUrl,
    logo: `${siteUrl}/brand/logo.svg`,
    image: `${siteUrl}/opengraph-image`,
    telephone: `+84${contact.hotlineTel.replace(/^0/, "")}`,
    ...(isPlaceholder(contact.email) ? {} : { email: contact.email }),
    ...(isPlaceholder(contact.address) ? {} : { address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "VN" } }),
    areaServed: "VN",
    sameAs: [contact.facebookUrl],
  };
  return (
    <>
      <JsonLd data={org} />
      <Hero hero={data.hero} project={data.heroProject} tagline={contact.tagline} />
      <StylePicker styles={data.styles} />
      <FeaturedProjects projects={data.featured} />
      <StatsCounter stats={data.stats} />
      <ProcessSteps steps={data.process} />
      <BeforeAfter data={data.beforeAfter} />
      <TestimonialsSection testimonials={data.testimonials} partners={data.partners} />
      <CtaSection contact={contact} />
    </>
  );
}
