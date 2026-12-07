import { DeferredImage } from "@/components/media/deferred-image";
import Link from "next/link";
import type { StyleCategory } from "@/lib/data/home";
import { Reveal } from "@/components/motion/reveal";

/** Thanh chọn nhanh phong cách: thẻ tròn có ảnh + tên, dẫn sang /du-an?style=... */
export function StylePicker({ styles }: { styles: StyleCategory[] }) {
  if (!styles.length) return null;
  return (
    <section aria-labelledby="style-title" className="border-b border-line bg-cream py-12 sm:py-16">
      <div className="container-site">
        <div className="flex items-end justify-between gap-6">
          <h2 id="style-title" className="eyebrow">
            Chọn nhanh theo phong cách
          </h2>
          <Link href="/du-an" className="hidden text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline sm:inline">
            Tất cả dự án
          </Link>
        </div>
        <Reveal>
          <ul className="-mx-gutter mt-8 flex snap-x gap-5 overflow-x-auto px-gutter pb-2 [scrollbar-width:none] sm:gap-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            {styles.map((style) => (
              <li key={style.slug} className="shrink-0 snap-start">
                <Link
                  href={`/du-an?style=${style.slug}`}
                  className="group flex w-24 flex-col items-center gap-3 text-center focus-visible:outline-none sm:w-28 lg:w-full"
                >
                  <span className="relative block size-24 overflow-hidden rounded-full bg-cream-dark ring-1 ring-line ring-offset-4 ring-offset-cream transition-[box-shadow] group-hover:ring-charcoal group-focus-visible:ring-2 group-focus-visible:ring-charcoal sm:size-28">
                    {style.imageUrl && (
                      <DeferredImage
                        src={style.imageUrl}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover transition-transform duration-700 ease-brand group-hover:scale-110"
                      />
                    )}
                  </span>
                  <span className="font-heading text-[0.6875rem] font-medium tracking-brand-tight text-ink uppercase">
                    {style.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
