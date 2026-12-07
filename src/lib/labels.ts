import type { CommentStatus, LeadStatus, ProjectStatus } from "@/types/database";

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Mới",
  contacted: "Đã liên hệ",
  quoted: "Đã báo giá",
  won: "Chốt",
  lost: "Mất",
};
export const LEAD_STATUSES = Object.keys(LEAD_STATUS_LABEL) as LeadStatus[];

export const COMMENT_STATUS_LABEL: Record<CommentStatus, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  spam: "Spam",
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "Nháp",
  published: "Đã đăng",
  archived: "Lưu trữ",
};

const ACTION_LABEL: Record<string, string> = {
  create: "đã tạo",
  update: "đã sửa",
  publish: "đã đăng",
  unpublish: "đã ẩn",
  archive: "đã lưu trữ",
  delete: "đã xoá",
  duplicate: "đã nhân bản",
  approve: "đã duyệt",
  spam: "đã đánh dấu spam",
  reply: "đã trả lời",
  status: "đã đổi trạng thái",
  upload: "đã tải lên",
  invite: "đã mời",
  role: "đã đổi vai trò",
  lock: "đã khoá",
  unlock: "đã mở khoá",
  export: "đã xuất",
};
const ENTITY_LABEL: Record<string, string> = {
  project: "dự án",
  image: "ảnh",
  comment: "bình luận",
  lead: "khách",
  category: "danh mục",
  settings: "cài đặt",
  user: "người dùng",
  profile: "hồ sơ",
  sync: "đồng bộ",
};
export function describeActivity(action: string, entity: string): string {
  return `${ACTION_LABEL[action] ?? action} ${ENTITY_LABEL[entity] ?? entity}`;
}
