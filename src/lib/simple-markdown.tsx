import type { ReactNode } from "react";

/**
 * Bộ đọc Markdown tối giản cho trang hướng dẫn admin (tiêu đề, đoạn, danh sách lồng nhau,
 * ảnh, **đậm**, `code`, đường kẻ). Chỉ dùng cho tài liệu nội bộ trong repo, không cho nội dung người dùng.
 */

export interface Heading {
  id: string;
  text: string;
}

type Line = { indent: number; text: string };

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function inline(text: string, key: string, imageSrc: (src: string) => string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|!\[[^\]]*\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${key}-${i++}`;
    if (t.startsWith("**")) out.push(<strong key={k}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={k} className="rounded bg-secondary px-1 py-0.5 text-[0.9em]">{t.slice(1, -1)}</code>);
    else if (t.startsWith("![")) {
      const mm = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(t)!;
      out.push(
        // eslint-disable-next-line @next/next/no-img-element -- ảnh chụp màn hình tĩnh, không cần loader
        <img key={k} src={imageSrc(mm[2])} alt={mm[1]} loading="lazy" className="my-3 block max-w-full rounded-md border border-line" />,
      );
    } else out.push(<em key={k}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const listMarker = /^(?:[-*]|\d+\.)\s+/;

function parseBlocks(lines: Line[], key: string, imageSrc: (src: string) => string, headings: Heading[]): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;
  let n = 0;
  while (i < lines.length) {
    const { text, indent } = lines[i];
    const k = `${key}.${n++}`;
    if (!text.trim()) {
      i++;
      continue;
    }
    if (/^---+$/.test(text.trim())) {
      nodes.push(<hr key={k} className="my-8 border-line" />);
      i++;
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(text);
    if (h) {
      const level = h[1].length;
      const id = slugify(h[2]);
      if (level === 2) headings.push({ id, text: h[2] });
      const cls =
        level === 1 ? "font-heading text-2xl" : level === 2 ? "mt-10 scroll-mt-20 border-t border-line pt-8 font-heading text-xl" : "mt-6 font-medium";
      const Tag = (level === 1 ? "h1" : level === 2 ? "h2" : "h3") as "h1" | "h2" | "h3";
      nodes.push(
        <Tag key={k} id={id} className={cls}>
          {inline(h[2], k, imageSrc)}
        </Tag>,
      );
      i++;
      continue;
    }
    if (listMarker.test(text)) {
      const ordered = /^\d+\./.test(text);
      const items: ReactNode[] = [];
      while (i < lines.length && lines[i].indent === indent && listMarker.test(lines[i].text) && /^\d+\./.test(lines[i].text) === ordered) {
        const first = lines[i].text.replace(listMarker, "");
        i++;
        // Dòng con: thụt sâu hơn hoặc dòng trống nằm giữa các dòng con
        const children: Line[] = [];
        while (i < lines.length && (lines[i].indent > indent || (!lines[i].text.trim() && i + 1 < lines.length && lines[i + 1].indent > indent))) {
          children.push(lines[i]);
          i++;
        }
        const ik = `${k}-${items.length}`;
        items.push(
          <li key={ik} className="mt-1.5">
            {inline(first, ik, imageSrc)}
            {children.length > 0 && parseBlocks(children, ik, imageSrc, headings)}
          </li>,
        );
        while (i < lines.length && !lines[i].text.trim()) i++;
      }
      nodes.push(
        ordered ? (
          <ol key={k} className="my-3 list-decimal space-y-1 pl-6">
            {items}
          </ol>
        ) : (
          <ul key={k} className="my-3 list-disc space-y-1 pl-6">
            {items}
          </ul>
        ),
      );
      continue;
    }
    // Đoạn văn: gom các dòng liền nhau cùng mức thụt
    const para: string[] = [text.trim()];
    i++;
    while (i < lines.length && lines[i].text.trim() && lines[i].indent === indent && !listMarker.test(lines[i].text) && !/^#/.test(lines[i].text)) {
      para.push(lines[i].text.trim());
      i++;
    }
    nodes.push(
      <p key={k} className="my-3 leading-relaxed">
        {inline(para.join(" "), k, imageSrc)}
      </p>,
    );
  }
  return nodes;
}

export function renderMarkdown(source: string, imageSrc: (src: string) => string = (s) => s) {
  const raw = source.replace(/\r\n/g, "\n").split("\n");
  const base = (l: string) => l.length - l.trimStart().length;
  const lines: Line[] = raw.map((l) => ({ indent: base(l), text: l.trimStart() }));
  const headings: Heading[] = [];
  const content = parseBlocks(lines, "md", imageSrc, headings);
  return { content, headings };
}
