import { Construction } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";

/** Trang tạm cho mục sẽ làm ở prompt sau. */
export function ComingSoon({ title, prompt }: { title: string; prompt: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex flex-col items-center rounded-lg border border-dashed border-line bg-white px-6 py-16 text-center">
        <Construction className="size-8 text-walnut-ink" strokeWidth={1.25} aria-hidden />
        <p className="mt-4 text-ink">Mục này đang được xây dựng.</p>
        <p className="mt-1 text-sm text-ink-muted">{prompt}</p>
      </div>
    </>
  );
}
