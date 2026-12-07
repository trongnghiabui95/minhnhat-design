import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProjectFacets } from "@/lib/data/projects";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Phong cách thiết kế",
  description: "Japandi, Indochine, Hiện đại, Bắc Âu, Tân cổ điển, Wabi-sabi: tìm phong cách nội thất hợp với gia đình bạn.",
  alternates: { canonical: "/phong-cach" },
};

export default async function StylesPage() {
  const { styles } = await getProjectFacets();
  return (
    <div className="container-site py-12 sm:py-16">
      <p className="eyebrow">Phong cách</p>
      <h1 className="mt-3 text-h1 font-light text-ink">Mỗi phong cách, một cách sống</h1>
      <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {styles.map((s) => (
          <li key={s.slug}>
            <Link href={`/phong-cach/${s.slug}`} className="group block">
              <span className="relative block aspect-[4/3] overflow-hidden bg-cream-dark">
                {s.imageUrl && (
                  <Image src={s.imageUrl} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.04]" />
                )}
              </span>
              <h2 className="mt-5 font-heading text-h3 font-normal tracking-brand-tight text-ink uppercase">{s.name}</h2>
              {s.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{s.description}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
