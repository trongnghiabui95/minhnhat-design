"use client";

import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Youtube from "@tiptap/extension-youtube";
import { Placeholder } from "@tiptap/extensions";
import { useState } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  Video,
} from "lucide-react";
import { ProjectImage } from "@/lib/tiptap-image";
import { imageUrl } from "@/lib/image-loader";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface EditorImage {
  storagePath: string;
  alt: string | null;
}

function ToolButton({
  label,
  active,
  onClick,
  children,
  disabled,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded text-ink-muted transition-colors hover:bg-secondary hover:text-ink disabled:opacity-30",
        active && "bg-secondary text-ink",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Trình soạn thảo bài viết (Tiptap): tiêu đề, đậm, nghiêng, danh sách, trích dẫn, link,
 * chèn ảnh từ thư viện ảnh của dự án, nhúng video YouTube. Lưu dạng JSON.
 */
export function RichTextEditor({
  value,
  onChange,
  images = [],
  placeholder = "Viết câu chuyện dự án…",
}: {
  value: JSONContent | null | undefined;
  onChange: (json: JSONContent) => void;
  images?: EditorImage[];
  placeholder?: string;
}) {
  const [picker, setPicker] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        code: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["http", "https"] },
      }),
      ProjectImage.configure({ inline: false }),
      Youtube.configure({ nocookie: true, modestBranding: true, width: 640, height: 360 }),
      Placeholder.configure({ placeholder }),
    ],
    content: value ?? undefined,
    editorProps: {
      attributes: {
        class:
          "prose-admin min-h-64 px-4 py-3 text-sm leading-relaxed text-ink outline-none [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-medium [&_h3]:mt-4 [&_h3]:font-medium [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-walnut [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-walnut-ink [&_a]:underline [&_img]:my-3 [&_img]:max-h-80 [&_img]:rounded [&_iframe]:my-3 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-ink-muted/60 [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  if (!editor) return <div className="h-72 animate-pulse rounded-md border border-input bg-white" />;

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Dán đường link (để trống để bỏ link):", prev ?? "https://");
    if (url === null) return;
    if (!url || url === "https://") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else if (/^https?:\/\//.test(url)) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };
  const addVideo = () => {
    const url = window.prompt("Dán link YouTube:");
    if (url && /youtu\.?be/.test(url)) editor.commands.setYoutubeVideo({ src: url });
  };

  return (
    <div className="rounded-md border border-input bg-white focus-within:border-charcoal">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5" role="toolbar" aria-label="Định dạng">
        <ToolButton label="Tiêu đề lớn" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-4" />
        </ToolButton>
        <ToolButton label="Tiêu đề nhỏ" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-4" />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <ToolButton label="Đậm" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="size-4" />
        </ToolButton>
        <ToolButton label="Nghiêng" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="size-4" />
        </ToolButton>
        <ToolButton label="Link" active={editor.isActive("link")} onClick={setLink}>
          <Link2 className="size-4" />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <ToolButton label="Danh sách" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="size-4" />
        </ToolButton>
        <ToolButton label="Danh sách số" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="size-4" />
        </ToolButton>
        <ToolButton label="Trích dẫn" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote className="size-4" />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <ToolButton label="Chèn ảnh từ thư viện" onClick={() => setPicker(true)} disabled={images.length === 0}>
          <ImagePlus className="size-4" />
        </ToolButton>
        <ToolButton label="Nhúng video YouTube" onClick={addVideo}>
          <Video className="size-4" />
        </ToolButton>
        <span className="flex-1" />
        <ToolButton label="Hoàn tác" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <Undo2 className="size-4" />
        </ToolButton>
        <ToolButton label="Làm lại" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <Redo2 className="size-4" />
        </ToolButton>
      </div>
      <EditorContent editor={editor} />

      <Dialog open={picker} onOpenChange={setPicker}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chèn ảnh từ thư viện dự án</DialogTitle>
          </DialogHeader>
          <ul className="grid max-h-[60vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {images.map((img) => (
              <li key={img.storagePath}>
                <button
                  type="button"
                  className="block aspect-[4/3] w-full overflow-hidden rounded border border-line hover:ring-2 hover:ring-charcoal"
                  onClick={() => {
                    editor
                      .chain()
                      .focus()
                      .setImage({ src: imageUrl(img.storagePath, 1280), alt: img.alt ?? "" })
                      .updateAttributes("image", { storagePath: img.storagePath })
                      .run();
                    setPicker(false);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl(img.storagePath, 480)} alt={img.alt ?? ""} className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
