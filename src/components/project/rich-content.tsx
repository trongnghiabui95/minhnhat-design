import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { LazyEmbed } from "@/components/project/video-embed";
import { youtubeId } from "@/lib/embeds";

/**
 * Hiển thị nội dung bài viết (Tiptap JSON) thành React một cách an toàn:
 * chỉ dựng các khối được phép, link chỉ http(s), video chỉ YouTube. Không dùng innerHTML.
 */
type Mark = { type: string; attrs?: Record<string, unknown> };
type Node = { type: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: Node[] };

const safeHref = (href: unknown) => (typeof href === "string" && /^https?:\/\//i.test(href) ? href : null);

function renderText(node: Node, key: number): ReactNode {
  let el: ReactNode = node.text ?? "";
  for (const m of node.marks ?? []) {
    if (m.type === "bold") el = <strong key={key}>{el}</strong>;
    else if (m.type === "italic") el = <em key={key}>{el}</em>;
    else if (m.type === "underline") el = <u key={key}>{el}</u>;
    else if (m.type === "strike") el = <s key={key}>{el}</s>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (href)
        el = (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-walnut-ink underline underline-offset-4">
            {el}
          </a>
        );
    }
  }
  return <Fragment key={key}>{el}</Fragment>;
}

function renderNodes(nodes: Node[] | undefined, title: string): ReactNode[] {
  return (nodes ?? []).map((n, i) => renderNode(n, i, title));
}

function renderNode(n: Node, key: number, title: string): ReactNode {
  switch (n.type) {
    case "text":
      return renderText(n, key);
    case "paragraph":
      return <p key={key}>{renderNodes(n.content, title)}</p>;
    case "heading": {
      const level = n.attrs?.level === 3 ? 3 : 2;
      return level === 3 ? <h3 key={key}>{renderNodes(n.content, title)}</h3> : <h2 key={key}>{renderNodes(n.content, title)}</h2>;
    }
    case "bulletList":
      return <ul key={key}>{renderNodes(n.content, title)}</ul>;
    case "orderedList":
      return <ol key={key}>{renderNodes(n.content, title)}</ol>;
    case "listItem":
      return <li key={key}>{renderNodes(n.content, title)}</li>;
    case "blockquote":
      return <blockquote key={key}>{renderNodes(n.content, title)}</blockquote>;
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "image": {
      const path = typeof n.attrs?.storagePath === "string" ? n.attrs.storagePath : null;
      const alt = typeof n.attrs?.alt === "string" && n.attrs.alt ? n.attrs.alt : title;
      if (!path) return null; // chỉ hiện ảnh từ thư viện dự án
      return (
        <figure key={key} className="not-prose my-10">
          <span className="relative block aspect-[3/2] overflow-hidden bg-cream-dark">
            <Image src={path} alt={alt} fill sizes="(min-width: 1024px) 768px, 100vw" className="object-cover" loading="lazy" />
          </span>
        </figure>
      );
    }
    case "youtube": {
      const id = youtubeId(typeof n.attrs?.src === "string" ? n.attrs.src : null);
      if (!id) return null;
      return (
        <div key={key} className="not-prose my-10">
          <LazyEmbed src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} thumbnail={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} />
        </div>
      );
    }
    default:
      return null; // khối lạ: bỏ qua
  }
}

export function RichContent({ json, title }: { json: unknown; title: string }) {
  const doc = json as Node | null;
  if (!doc || doc.type !== "doc" || !Array.isArray(doc.content) || doc.content.length === 0) return null;
  return <div className="prose-minhat">{renderNodes(doc.content, title)}</div>;
}
