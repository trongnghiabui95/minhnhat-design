import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { renderMarkdown } from "@/lib/simple-markdown";

export const metadata: Metadata = { title: "Hướng dẫn sử dụng" };

/** Trang hướng dẫn đọc thẳng docs/HUONG-DAN-ADMIN.md: sửa tài liệu một chỗ, admin và GitHub cùng thấy. */
export default async function GuidePage() {
  await requirePageRole("editor");
  const source = await readFile(path.join(process.cwd(), "docs", "HUONG-DAN-ADMIN.md"), "utf8");
  // Bỏ tiêu đề # đầu file (đã có PageHeader); ảnh trỏ ../public/... → /...
  const body = source.replace(/^# .*\n/, "");
  const { content, headings } = renderMarkdown(body, (src) => src.replace(/^(\.\.\/)?public\//, "/"));

  return (
    <>
      <PageHeader title="Hướng dẫn sử dụng" description="Cách dùng trang quản trị. Bấm mục bên dưới để nhảy tới phần cần xem." />
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Mục lục" className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
          <ol className="space-y-1 rounded-lg border border-line bg-white p-4 text-sm">
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="block rounded px-2 py-1 text-ink-muted hover:bg-secondary hover:text-ink">
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-3xl rounded-lg border border-line bg-white px-6 py-4 text-[15px] text-ink">{content}</article>
      </div>
    </>
  );
}
