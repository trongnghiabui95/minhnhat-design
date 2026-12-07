import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { ActionBar } from "@/components/project/action-bar";
import { Comments } from "@/components/project/comments";
import { Gallery } from "@/components/project/gallery";
import { HotspotImage } from "@/components/project/hotspot-image";
import { RichContent } from "@/components/project/rich-content";
import { LazyEmbed } from "@/components/project/video-embed";
import { ViewTracker } from "@/components/project/view-tracker";
import { Watermark } from "@/components/project/watermark";
import { ProjectCard } from "@/components/project/project-card";
import { BeforeAfterSlider } from "@/components/home/before-after-slider";
import { JsonLd } from "@/components/seo/json-ld";
import { getProjectDetail, getWatermarkEnabled, listPublishedSlugs } from "@/lib/data/project-detail";
import { getContactSettings } from "@/lib/site-settings";
import { imageUrl } from "@/lib/image-loader";
import { siteUrl } from "@/lib/env";
import { formatArea, formatNumber } from "@/lib/format";
import { tourEmbedUrl, youtubeId } from "@/lib/embeds";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await listPublishedSlugs()).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const d = await getProjectDetail(slug, isEnabled);
  if (!d) return { title: "Không tìm thấy dự án" };
  const p = d.project;
  const description = p.seo_description || p.summary || `Dự án ${p.title} – MINHAT Design.`;
  const ogImage = d.cover ? imageUrl(d.cover.storage_path, 1280) : undefined;
  return {
    title: p.seo_title || p.title,
    description,
    alternates: { canonical: `/du-an/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.seo_title || p.title,
      description,
      url: `/du-an/${p.slug}`,
      images: ogImage ? [{ url: ogImage, width: 1280, height: 853, alt: d.cover?.alt ?? p.title }] : undefined,
    },
    twitter: { card: "summary_large_image" },
    robots: p.status !== "published" ? { index: false, follow: false } : undefined,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const [d, contact, watermark] = await Promise.all([getProjectDetail(slug, draft), getContactSettings(), getWatermarkEnabled()]);
  if (!d) notFound();
  const { project: p, categories, images, cover, similar, comments } = d;

  const styles = categories.filter((c) => c.type === "style");
  const gallery = images.filter((i) => i.kind === "gallery");
  const before = images.find((i) => i.kind === "before");
  const after = images.find((i) => i.kind === "after");
  const floorplans = images.filter((i) => i.kind === "floorplan");
  const withHotspots = images.filter((i) => i.hotspots.length > 0);
  const url = `${siteUrl}/du-an/${p.slug}`;
  const vid = youtubeId(p.video_url);
  const tour = tourEmbedUrl(p.tour360_url);

  const facts: [string, string | null][] = [
    ["Địa điểm", p.location],
    ["Diện tích", formatArea(p.area_m2 === null ? null : Number(p.area_m2))],
    ["Năm", p.year ? String(p.year) : null],
    ["Loại công trình", p.building_type],
    ["Ngân sách tham khảo", p.budget_range],
    ["Kiến trúc sư phụ trách", p.architect],
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: p.title,
      headline: p.title,
      description: p.summary ?? undefined,
      url,
      image: cover ? imageUrl(cover.storage_path, 1280) : undefined,
      datePublished: p.published_at ?? undefined,
      dateModified: p.updated_at,
      author: { "@type": "Organization", name: "MINHAT Design", url: siteUrl },
      keywords: [...categories.map((c) => c.name), ...p.materials].join(", ") || undefined,
      locationCreated: p.location ? { "@type": "Place", name: p.location } : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Dự án", item: `${siteUrl}/du-an` },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];

  return (
    <article className="pb-24 lg:pb-0">
      <JsonLd data={jsonLd} />
      {!draft && <ViewTracker projectId={p.id} />}
      {draft && (
        <div className="bg-walnut px-4 py-2 text-center text-sm text-cream">
          Đang xem trước ({p.status === "published" ? "đã đăng" : p.status === "draft" ? "bản nháp" : "lưu trữ"}).{" "}
          <a href={`/api/thoat-xem-truoc?back=/du-an/${p.slug}`} className="underline">
            Thoát xem trước
          </a>
        </div>
      )}

      {/* Ảnh bìa toàn chiều rộng */}
      <header>
        <div className="relative aspect-[4/3] max-h-[82svh] w-full overflow-hidden bg-charcoal-900 sm:aspect-[16/9]">
          {cover && <Image src={cover.storage_path} alt={cover.alt ?? p.title} fill priority fetchPriority="high" sizes="100vw" className="object-cover" />}
          {cover && watermark && <Watermark />}
        </div>
        <div className="container-site pt-10 sm:pt-14">
          <nav aria-label="Đường dẫn" className="text-xs text-ink-muted">
            <Link href="/" className="hover:text-ink">
              Trang chủ
            </Link>{" "}
            /{" "}
            <Link href="/du-an" className="hover:text-ink">
              Dự án
            </Link>{" "}
            / <span aria-current="page">{p.title}</span>
          </nav>
          {styles.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {styles.map((s) => (
                <li key={s.slug}>
                  <Link href={`/phong-cach/${s.slug}`} className="inline-flex h-8 items-center rounded-full border border-walnut/40 px-3 font-heading text-[0.6875rem] tracking-brand-tight text-walnut-ink uppercase hover:bg-walnut hover:text-cream">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <h1 className="mt-4 max-w-4xl text-h1 font-light text-balance text-ink">{p.title}</h1>
          {p.summary && <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-muted">{p.summary}</p>}
        </div>
      </header>

      <div className="container-site mt-12 grid gap-12 lg:grid-cols-[1fr_15rem] lg:gap-16">
        <div className="min-w-0">
          {/* Hộp thông tin */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-3">
            {facts
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="font-heading text-[0.625rem] tracking-brand text-ink-muted uppercase">{k}</dt>
                  <dd className="mt-1.5 text-ink">{v}</dd>
                </div>
              ))}
          </dl>

          {/* Câu chuyện */}
          <div className="mt-14 max-w-prose">
            {p.client_brief && (
              <section aria-labelledby="brief-title">
                <h2 id="brief-title" className="eyebrow">
                  Mong muốn của chủ nhà
                </h2>
                <p className="mt-4 font-heading text-h3 leading-relaxed font-light text-ink">{p.client_brief}</p>
              </section>
            )}
            {p.solution && (
              <section aria-labelledby="solution-title" className="mt-12">
                <h2 id="solution-title" className="eyebrow">
                  Giải pháp
                </h2>
                <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink">{p.solution}</p>
              </section>
            )}
            <div className="mt-12">
              <RichContent json={p.content_json} title={p.title} />
            </div>
          </div>

          {/* Thư viện ảnh */}
          {gallery.length > 0 && (
            <section aria-labelledby="gallery-title" className="mt-20">
              <h2 id="gallery-title" className="text-h2 font-light text-ink">
                Hình ảnh <span className="text-ink-muted">({gallery.length})</span>
              </h2>
              <div className="mt-8">
                <Gallery images={gallery} project={{ id: p.id, slug: p.slug, title: p.title }} watermark={watermark} />
              </div>
            </section>
          )}

          {/* Hotspot */}
          {withHotspots.length > 0 && (
            <section aria-labelledby="hotspot-title" className="mt-20">
              <h2 id="hotspot-title" className="text-h2 font-light text-ink">
                Chi tiết sản phẩm
              </h2>
              <p className="mt-2 text-ink-muted">Bấm vào các chấm tròn để xem vật dụng trong không gian.</p>
              <div className="mt-8 grid gap-10">
                {withHotspots.map((img) => (
                  <HotspotImage key={img.id} image={img} watermark={watermark} />
                ))}
              </div>
            </section>
          )}

          {/* Trước / Sau */}
          {before && after && (
            <section aria-labelledby="ba-title" className="mt-20">
              <h2 id="ba-title" className="text-h2 font-light text-ink">
                Trước & Sau
              </h2>
              <div className="mt-8">
                <BeforeAfterSlider
                  before={{ storagePath: before.storage_path, alt: before.alt ?? `${p.title} – trước`, width: before.width, height: before.height }}
                  after={{ storagePath: after.storage_path, alt: after.alt ?? `${p.title} – sau`, width: after.width, height: after.height }}
                  sizes="(min-width: 1024px) 900px, 100vw"
                />
              </div>
            </section>
          )}

          {/* Mặt bằng */}
          {floorplans.length > 0 && (
            <section aria-labelledby="plan-title" className="mt-20">
              <h2 id="plan-title" className="text-h2 font-light text-ink">
                Mặt bằng
              </h2>
              <div className="mt-8">
                <Gallery images={floorplans} project={{ id: p.id, slug: p.slug, title: p.title }} layout="single" />
              </div>
            </section>
          )}

          {/* Vật liệu & màu */}
          {(p.materials.length > 0 || p.color_palette.length > 0) && (
            <section aria-labelledby="materials-title" className="mt-20 grid gap-10 border-t border-line pt-12 sm:grid-cols-2">
              <h2 id="materials-title" className="sr-only">
                Vật liệu và màu sắc
              </h2>
              {p.materials.length > 0 && (
                <div>
                  <h3 className="eyebrow">Vật liệu</h3>
                  <ul className="mt-5 divide-y divide-line border-y border-line">
                    {p.materials.map((m) => (
                      <li key={m} className="py-3 text-ink">
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {p.color_palette.length > 0 && (
                <div>
                  <h3 className="eyebrow">Bảng màu</h3>
                  <ul className="mt-5 grid grid-cols-2 gap-4">
                    {p.color_palette.map((c) => (
                      <li key={c} className="flex items-center gap-3">
                        <span className="size-12 shrink-0 border border-line" style={{ backgroundColor: c }} aria-hidden />
                        <span className="font-mono text-sm text-ink-muted">{c.toUpperCase()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Video / tour 360 */}
          {(vid || tour) && (
            <section aria-labelledby="media-title" className="mt-20 grid gap-8">
              <h2 id="media-title" className="text-h2 font-light text-ink">
                {vid && tour ? "Video & tour 360°" : vid ? "Video" : "Tour 360°"}
              </h2>
              {vid && (
                <LazyEmbed src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`} title={`Video ${p.title}`} thumbnail={`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`} />
              )}
              {tour && <LazyEmbed src={tour} title={`Tour 360° ${p.title}`} kind="tour" thumbnail={cover ? imageUrl(cover.storage_path, 1280) : undefined} />}
            </section>
          )}

          <div className="mt-20 border-t border-line pt-14">
            <Comments projectId={p.id} comments={comments} />
          </div>
        </div>

        <aside aria-label="Hành động">
          <ActionBar
            project={{ id: p.id, slug: p.slug, title: p.title }}
            url={url}
            likeCount={p.like_count}
            coverPath={cover?.storage_path ?? null}
            contact={{ hotline: contact.hotline, hotlineTel: contact.hotlineTel }}
          />
          <p className="mt-6 hidden text-sm text-ink-muted lg:block">{formatNumber(p.view_count)} lượt xem</p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similar-title" className="mt-24 bg-cream-dark py-section">
          <div className="container-site">
            <h2 id="similar-title" className="text-h2 font-light text-ink">
              Dự án tương tự
            </h2>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((s) => (
                <li key={s.id}>
                  <ProjectCard project={s} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Toaster />
    </article>
  );
}
