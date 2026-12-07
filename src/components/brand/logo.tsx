import { cn } from "@/lib/utils";

/**
 * Chữ lồng M + N (vẽ lại từ docs/brand). Dùng currentColor để đổi màu theo nền:
 * bạc #B8B2AC trên nền than nâu, than nâu #3D342E trên nền sáng.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="38 30 240 248"
      className={cn("h-8 w-auto", className)}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <polygon points="38,30 70,30 160,104 250,30 278,30 278,52 160,140 38,52" />
      {/* Thanh phải có khấc nhỏ như logo gốc */}
      <polygon points="250,30 278,30 278,278 250,278 250,158 263,158 263,144 250,144" />
      <polygon points="38,66 278,250 278,278 244,278 38,104" />
      <rect x="38" y="88" width="28" height="190" />
    </svg>
  );
}

/** Logo ngang: chữ lồng + "MINHAT DESIGN" giãn chữ rộng. */
export function Logo({
  className,
  markClassName,
  showTagline = false,
  tagline = "Thiết Kế & Thi Công",
}: {
  className?: string;
  markClassName?: string;
  showTagline?: boolean;
  tagline?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className={cn("h-8 shrink-0 text-silver", markClassName)} />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[0.8125rem] font-normal tracking-brand-wide whitespace-nowrap sm:text-sm">
          MINHAT DESIGN
        </span>
        {showTagline && (
          <span className="mt-1.5 font-heading text-[0.625rem] font-light tracking-brand text-silver uppercase">
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
