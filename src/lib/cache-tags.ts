/**
 * Tag cache dùng chung. Admin gọi revalidateTag(tag) sau khi sửa để trang khách cập nhật ngay
 * (trang vẫn tự làm mới mỗi giờ nhờ ISR).
 */
export const CACHE_TAGS = {
  projects: "projects",
  categories: "categories",
  siteSettings: "site-settings",
  comments: "comments",
} as const;

export const ISR_REVALIDATE_SECONDS = 3600;
