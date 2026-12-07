/** Các tab trong Google Sheet "MINHAT-du-lieu" (theo Prompt 16). Cột A luôn là id để cập nhật đúng dòng. */
export const TABS = {
  projects: {
    name: "Du an",
    headers: ["id", "ten", "slug", "phong cach", "khong gian", "loai cong trinh", "dia diem", "dien tich m2", "nam", "ngan sach", "tom tat", "vat lieu", "mau sac", "trang thai", "noi bat", "luot xem", "luot thich", "link trang web", "link thu muc anh", "ngay tao", "ngay sua"],
  },
  images: {
    name: "Hinh anh",
    headers: ["id", "du an", "ten file", "loai (gallery/truoc/sau/mat bang)", "chu thich", "thu tu", "link file tren Drive"],
  },
  leads: {
    name: "Khach lien he",
    headers: ["id", "thoi gian", "ho ten", "so dien thoai", "email", "nhu cau", "dien tich", "ngan sach", "du an quan tam", "trang thai", "ghi chu"],
  },
  comments: {
    name: "Binh luan",
    headers: ["id", "thoi gian", "du an", "ten", "noi dung", "so sao", "trang thai"],
  },
  categories: {
    name: "Danh muc",
    headers: ["id", "loai (phong cach/khong gian/cong trinh)", "ten", "slug", "thu tu", "mo ta"],
  },
  settings: {
    name: "Cai dat",
    headers: ["ten muc", "gia tri"],
  },
  users: {
    name: "Nguoi dung",
    headers: ["id", "ho ten", "email", "vai tro", "trang thai", "ngay tao"],
  },
} as const;

export type TabKey = keyof typeof TABS;
export const TAB_LIST = Object.values(TABS);
