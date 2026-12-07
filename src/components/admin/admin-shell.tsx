"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CircleHelp,
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  RefreshCw,
  Settings,
  Tags,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { adminNav, type AdminNavKey } from "@/components/admin/nav-config";
import { logoutAction } from "@/app/admin/(auth)/actions";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/database";

const ICONS: Record<AdminNavKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  categories: Tags,
  posts: Newspaper,
  media: Images,
  comments: MessageSquare,
  leads: Users,
  sync: RefreshCw,
  settings: Settings,
  users: UserCog,
  help: CircleHelp,
};

export interface AdminUser {
  name: string;
  email: string | null;
  role: UserRole;
  avatarUrl: string | null;
}

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

function NavList({
  role,
  badges,
  onNavigate,
}: {
  role: UserRole;
  badges: Partial<Record<AdminNavKey, number>>;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <ul className="grid gap-0.5">
      {adminNav
        .filter((item) => !item.adminOnly || role === "admin")
        .map((item) => {
          const Icon = ICONS[item.key];
          const active = isActive(pathname, item.href);
          const badge = badges[item.key];
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-cream/10 text-cream" : "text-silver-light hover:bg-cream/5 hover:text-cream",
                )}
              >
                <Icon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                <span className="flex-1">{item.label}</span>
                {!!badge && (
                  <span className="min-w-5 rounded-full bg-walnut px-1.5 text-center text-[0.6875rem] leading-5 font-medium text-cream">
                    {badge > 99 ? "99+" : badge}
                    <span className="sr-only"> mục mới</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
    </ul>
  );
}

function Avatar({ user }: { user: AdminUser }) {
  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(-2)
    .join("")
    .toUpperCase();
  return user.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatarUrl} alt="" className="size-8 rounded-full object-cover" />
  ) : (
    <span className="flex size-8 items-center justify-center rounded-full bg-charcoal text-xs font-medium text-cream">
      {initials || "A"}
    </span>
  );
}

/** Khung trang admin: sidebar (thu gọn thành menu trượt trên mobile) + topbar. */
export function AdminShell({
  user,
  badges,
  children,
}: {
  user: AdminUser;
  badges: Partial<Record<AdminNavKey, number>>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-3 text-cream">
      <LogoMark className="h-7 text-silver" />
      <span className="flex flex-col leading-tight">
        <span className="font-heading text-xs tracking-brand">MINHAT DESIGN</span>
        <span className="text-[0.6875rem] text-silver">Quản trị</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-svh bg-[#f3f1ed] lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Sidebar desktop */}
      <div className="hidden bg-charcoal lg:block">
        <aside className="sticky top-0 flex h-svh flex-col gap-6 overflow-y-auto py-5">
          {brand}
          <nav aria-label="Menu quản trị" className="px-2">
            <NavList role={user.role} badges={badges} />
          </nav>
        </aside>
      </div>

      {/* Menu trượt mobile */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 border-r-0 bg-charcoal p-0 py-5 text-cream">
          <SheetTitle className="sr-only">Menu quản trị</SheetTitle>
          <SheetDescription className="sr-only">Các mục quản trị website</SheetDescription>
          {brand}
          <nav aria-label="Menu quản trị" className="mt-6 px-2">
            <NavList role={user.role} badges={badges} onNavigate={() => setOpen(false)} />
          </nav>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Mở menu quản trị"
            className="-ml-1 inline-flex size-10 items-center justify-center rounded-md text-ink hover:bg-secondary lg:hidden"
          >
            <Menu className="size-5" strokeWidth={1.5} />
          </button>
          <div className="flex-1" />
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-ink-muted hover:bg-secondary hover:text-ink"
          >
            <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden />
            <span className="hidden sm:inline">Xem trang web</span>
          </Link>
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md p-1 hover:bg-secondary [&::-webkit-details-marker]:hidden">
              <Avatar user={user} />
              <span className="hidden text-left sm:block">
                <span className="block text-sm leading-tight text-ink">{user.name}</span>
                <span className="block text-xs leading-tight text-ink-muted">
                  {user.role === "admin" ? "Quản trị viên" : "Biên tập viên"}
                </span>
              </span>
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-md border border-line bg-white p-1 shadow-lg">
              <p className="truncate px-3 py-2 text-xs text-ink-muted">{user.email}</p>
              <Link href="/admin/tai-khoan" className="block rounded px-3 py-2 text-sm text-ink hover:bg-secondary">
                Tài khoản & bảo mật
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-ink hover:bg-secondary"
                >
                  <LogOut className="size-4" strokeWidth={1.5} aria-hidden />
                  Đăng xuất
                </button>
              </form>
            </div>
          </details>
        </header>
        <main id="noi-dung" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
