import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listPosts } from "@/lib/data/posts";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Cảm hứng thiết kế",
  description: "Bài viết về phong cách nội thất, vật liệu, kinh nghiệm thiết kế và thi công nhà ở từ MINHAT Design.",
  alternates: { canonical: "/blog" },
};

const fmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export default async function BlogPage() {
  const posts = await listPosts();
  return (
    <div className="container-site py-12 sm:py-16">
      <p className="eyebrow">Blog</p>
      <h1 className="mt-3 text-h1 font-light">Cảm hứng thiết kế</h1>
      {posts.length === 0 ? (
        <p className="mt-10 text-ink-muted">Bài viết đang được chuẩn bị.</p>
      ) : (
        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/blog/${p.slug}`} className="group block">
                <span className="relative block aspect-[3/2] overflow-hidden bg-cream-dark">
                  {p.cover_path && (
                    <Image src={p.cover_path} alt={p.cover_alt ?? ""} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  )}
                </span>
                {p.published_at && <time className="mt-4 block text-xs text-ink-muted">{fmt.format(new Date(p.published_at))}</time>}
                <h2 className="mt-2 font-heading text-h3 font-normal text-ink">{p.title}</h2>
                {p.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{p.excerpt}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
