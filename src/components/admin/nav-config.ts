export type AdminNavKey =
  | "dashboard"
  | "projects"
  | "categories"
  | "posts"
  | "media"
  | "comments"
  | "leads"
  | "sync"
  | "settings"
  | "users"
  | "help";

export interface AdminNavItem {
  key: AdminNavKey;
  href: string;
  label: string;
  adminOnly?: boolean;
}

export const adminNav: AdminNavItem[] = [
  { key: "dashboard", href: "/admin", label: "Tổng quan" },
  { key: "projects", href: "/admin/du-an", label: "Dự án" },
  { key: "categories", href: "/admin/danh-muc", label: "Danh mục" },
  { key: "posts", href: "/admin/bai-viet", label: "Bài viết" },
  { key: "media", href: "/admin/thu-vien-anh", label: "Thư viện ảnh" },
  { key: "comments", href: "/admin/binh-luan", label: "Bình luận" },
  { key: "leads", href: "/admin/khach-hang", label: "Khách liên hệ" },
  { key: "sync", href: "/admin/dong-bo", label: "Đồng bộ Drive", adminOnly: true },
  { key: "settings", href: "/admin/cai-dat", label: "Trang & Cài đặt", adminOnly: true },
  { key: "users", href: "/admin/nguoi-dung", label: "Người dùng", adminOnly: true },
  { key: "help", href: "/admin/huong-dan", label: "Hướng dẫn" },
];
