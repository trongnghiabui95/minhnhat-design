import { cn } from "@/lib/utils";

/** Ô nhập có nhãn + lỗi, dùng cho các form admin (nền sáng). */
export function FormField({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-charcoal focus:ring-2 focus:ring-charcoal/15 aria-invalid:border-destructive disabled:opacity-60";

export const buttonPrimaryClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-charcoal px-4 text-sm font-medium text-cream transition-colors hover:bg-charcoal-700 disabled:opacity-60";
