"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Ảnh chỉ bắt đầu tải khi sắp cuộn tới (cách khung nhìn ~150px).
 * loading="lazy" của trình duyệt tải khá sớm (cách 1250–2500px) nên ảnh phía dưới
 * tranh băng thông với ảnh hero, làm chậm LCP trên mạng di động.
 * Dùng cho ảnh không nằm ở màn hình đầu; ảnh đầu trang dùng <Image priority>.
 */
export function DeferredImage({ className, alt, ...props }: Omit<ImageProps, "priority" | "loading">) {
  const ref = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          obs.disconnect();
        }
      },
      { rootMargin: "150px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (show) return <Image {...props} alt={alt} className={className} loading="lazy" />;
  // Giữ chỗ (ảnh fill nằm trong khung đã có kích thước), không tải gì
  return <span ref={ref} aria-hidden className="absolute inset-0 block" />;
}
