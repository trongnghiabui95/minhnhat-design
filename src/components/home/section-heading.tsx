import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      <p className={cn("eyebrow", tone === "dark" && "text-silver")}>{eyebrow}</p>
      <h2 id={id} className={cn("mt-4 text-h2 font-light", tone === "dark" ? "text-cream" : "text-ink")}>
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 leading-relaxed", tone === "dark" ? "text-silver-light" : "text-ink-muted")}>{description}</p>
      )}
    </div>
  );
}
