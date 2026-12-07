import { LogoMark } from "@/components/brand/logo";

/** Đóng dấu logo MINHAT mờ ở góc ảnh (bật/tắt trong Cài đặt). Chỉ là lớp phủ khi hiển thị. */
export function Watermark() {
  return (
    <span aria-hidden className="pointer-events-none absolute right-3 bottom-3 z-[1] text-white/55 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] select-none">
      <LogoMark className="h-6 sm:h-8" />
    </span>
  );
}
