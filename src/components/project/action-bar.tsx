"use client";

import { useState } from "react";
import { Heart, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FacebookIcon, ZaloIcon } from "@/components/brand/social-icons";
import { SaveButton } from "@/components/project/save-button";
import { LeadForm } from "@/components/forms/lead-form";
import { useLike } from "@/lib/client/ideabook";
import { cn } from "@/lib/utils";

const btn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xs border border-line bg-white px-3.5 text-sm text-ink transition-colors hover:border-charcoal";

/**
 * Thanh hành động dính: Thích, Lưu, Chia sẻ (Facebook, Zalo, sao chép link),
 * "Tôi muốn thiết kế tương tự" mở form có sẵn dự án.
 */
export function ActionBar({
  project,
  url,
  likeCount,
  coverPath,
  contact,
}: {
  project: { id: string; slug: string; title: string };
  url: string;
  likeCount: number;
  coverPath: string | null;
  contact: { hotline: string; hotlineTel: string };
}) {
  const like = useLike(project.id, likeCount);
  const [formOpen, setFormOpen] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Đã sao chép link.");
    } catch {
      toast.error("Không sao chép được, hãy copy link trên thanh địa chỉ.");
    }
  };
  // Zalo không có link chia sẻ web công khai ổn định: điện thoại dùng bảng chia sẻ của máy (có Zalo),
  // máy tính sao chép link để dán vào Zalo.
  const shareZalo = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: project.title, url });
        return;
      } catch {
        /* người dùng huỷ */
      }
    }
    await copy();
    toast.message("Mở Zalo và dán link để gửi.");
  };

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 backdrop-blur lg:sticky lg:top-24 lg:bottom-auto lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
        <div className="container-site flex items-center gap-2 py-2.5 lg:flex-col lg:items-stretch lg:px-0 lg:py-0">
          <button type="button" onClick={like.toggle} aria-pressed={like.liked} className={cn(btn, "shrink-0")} aria-label={`${like.liked ? "Bỏ thích" : "Thích dự án"}, ${like.count} lượt thích`}>
            <Heart className={cn("size-[18px]", like.liked && "fill-[#c2410c] text-[#c2410c]")} strokeWidth={1.5} aria-hidden />
            <span className="tabular-nums">{like.count}</span>
          </button>
          <SaveButton
            variant="plain"
            label
            className="h-11 shrink-0 rounded-xs bg-white"
            item={{ type: "project", id: project.id, projectId: project.id, slug: project.slug, title: project.title, storagePath: coverPath }}
          />
          <Popover>
            <PopoverTrigger className={cn(btn, "shrink-0")} aria-label="Chia sẻ">
              <Share2 className="size-[18px]" strokeWidth={1.5} aria-hidden />
              <span className="hidden sm:inline lg:inline">Chia sẻ</span>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 rounded-xs p-1.5">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded px-3 py-2 text-sm hover:bg-secondary"
              >
                <FacebookIcon className="size-4" /> Facebook
              </a>
              <button type="button" onClick={shareZalo} className="flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-sm hover:bg-secondary">
                <ZaloIcon className="size-5" /> Zalo
              </button>
              <button type="button" onClick={copy} className="flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-sm hover:bg-secondary">
                <Link2 className="size-4" /> Sao chép link
              </button>
            </PopoverContent>
          </Popover>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-xs bg-charcoal px-4 font-heading text-[0.6875rem] font-medium tracking-brand-tight text-cream uppercase hover:bg-charcoal-700 lg:mt-2 lg:flex-none"
          >
            <span className="truncate">Thiết kế tương tự</span>
          </button>
        </div>
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto bg-cream sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-light">Tôi muốn thiết kế tương tự</DialogTitle>
            <DialogDescription>
              Dự án tham khảo: <span className="text-ink">{project.title}</span>. Kiến trúc sư sẽ gọi lại để tư vấn miễn phí.
            </DialogDescription>
          </DialogHeader>
          <LeadForm
            idPrefix="similar"
            source="project"
            projectId={project.id}
            fields={["area", "budget", "message"]}
            defaults={{ message: `Tôi muốn thiết kế tương tự dự án "${project.title}".` }}
            hotline={contact.hotline}
            hotlineTel={contact.hotlineTel}
            submitLabel="Gửi yêu cầu"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
