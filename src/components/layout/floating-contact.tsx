"use client";

import { useState } from "react";
import { MessageCircle, Phone, X } from "lucide-react";
import { ZaloIcon } from "@/components/brand/social-icons";
import { cn } from "@/lib/utils";

function MessengerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.5C6.6 2.5 2.5 6.4 2.5 11.6c0 2.7 1.1 5.1 3 6.8v3.1l2.9-1.6c1.1.3 2.3.5 3.6.5 5.4 0 9.5-3.9 9.5-9.1S17.4 2.5 12 2.5Zm1 12.2-2.4-2.6-4.8 2.6 5.3-5.6 2.5 2.6 4.7-2.6-5.3 5.6Z" />
    </svg>
  );
}

/**
 * Nút liên hệ nổi góc phải: Zalo, Gọi, Messenger (đọc từ cài đặt).
 * Trên điện thoại thu gọn thành 1 nút, bấm để mở.
 */
export function FloatingContact({ hotline, hotlineTel, zaloUrl, messengerUrl }: { hotline: string; hotlineTel: string; zaloUrl: string; messengerUrl: string }) {
  const [open, setOpen] = useState(false);
  const items = [
    { href: zaloUrl, label: "Chat Zalo", icon: <ZaloIcon className="size-6" />, cls: "bg-[#0068ff] text-white", external: true },
    { href: `tel:${hotlineTel}`, label: `Gọi ${hotline}`, icon: <Phone className="size-5" />, cls: "bg-charcoal text-cream", external: false },
    { href: messengerUrl, label: "Nhắn Messenger", icon: <MessengerIcon className="size-6" />, cls: "bg-white text-[#0866ff] ring-1 ring-line", external: true },
  ];
  return (
    <div className="fixed right-4 bottom-20 z-40 flex flex-col items-end gap-3 lg:bottom-6" role="group" aria-label="Liên hệ nhanh">
      <ul className={cn("flex flex-col items-end gap-3", !open && "hidden lg:flex")} id="floating-contact-list">
        {items.map((it) => (
          <li key={it.label}>
            <a
              href={it.href}
              {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cn("group flex items-center gap-2 rounded-full shadow-lg transition-transform hover:scale-105", it.cls)}
              aria-label={it.label}
            >
              <span className="hidden pl-4 text-sm whitespace-nowrap group-hover:inline group-focus-visible:inline">{it.label}</span>
              <span className="inline-flex size-12 items-center justify-center rounded-full">{it.icon}</span>
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="floating-contact-list"
        aria-label={open ? "Đóng liên hệ nhanh" : "Mở liên hệ nhanh"}
        className="inline-flex size-13 items-center justify-center rounded-full bg-walnut text-cream shadow-lg lg:hidden"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  );
}
