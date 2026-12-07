import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichContent } from "@/components/project/rich-content";
import { JsonLd } from "@/components/seo/json-ld";
import { getPost, listPosts } from "@/lib/data/posts";
import { imageUrl } from "@/lib/image-loader";
import { siteUrl } from "@/lib/env";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await listPosts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Không tìm thấy bài viết" };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      publishedTime: post.published_at ?? undefined,
      images: post.cover_path ? [{ url: imageUrl(post.cover_path, 1280), alt: post.cover_alt ?? post.title }] : undefined,
    },
  };
}

const fmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const url = `${siteUrl}/blog/${post.slug}`;
  return (
    <article className="container-site py-12 sm:py-16">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt ?? undefined,
            image: post.cover_path ? imageUrl(post.cover_path, 1280) : undefined,
            datePublished: post.published_at ?? undefined,
            dateModified: post.updated_at,
            author: { "@type": "Organization", name: "MINHAT Design", url: siteUrl },
            publisher: { "@type": "Organization", name: "MINHAT Design", logo: { "@type": "ImageObject", url: `${siteUrl}/brand/logo.svg` } },
            mainEntityOfPage: url,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: url },
            ],
          },
        ]}
      />
      <div className="mx-auto max-w-prose">
        <nav aria-label="Đường dẫn" className="text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink">
            Trang chủ
          </Link>{" "}
          /{" "}
          <Link href="/blog" className="hover:text-ink">
            Blog
          </Link>
        </nav>
        <h1 className="mt-4 text-h1 font-light text-balance">{post.title}</h1>
        {post.published_at && <time className="mt-3 block text-sm text-ink-muted">{fmt.format(new Date(post.published_at))}</time>}
      </div>
      {post.cover_path && (
        <div className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden bg-cream-dark">
          <Image src={post.cover_path} alt={post.cover_alt ?? post.title} fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="mx-auto mt-12 max-w-prose">
        {post.excerpt && <p className="mb-10 font-heading text-h3 leading-relaxed font-light">{post.excerpt}</p>}
        <RichContent json={post.content_json} title={post.title} />
        <div className="mt-16 border-t border-line pt-8">
          <Link href="/lien-he" className="inline-flex h-12 items-center rounded-xs bg-charcoal px-7 font-heading text-xs tracking-brand-tight text-cream uppercase">
            Nhận tư vấn miễn phí
          </Link>
        </div>
      </div>
    </article>
  );
}
