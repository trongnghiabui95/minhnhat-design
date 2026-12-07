import Image from "@tiptap/extension-image";

/**
 * Ảnh trong bài viết: lưu thêm storagePath (đường dẫn ảnh trong Storage) để trang khách
 * dựng srcset 480/1280/2560 thay vì chỉ dùng 1 cỡ.
 */
export const ProjectImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      storagePath: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-storage-path"),
        renderHTML: (attrs) => (attrs.storagePath ? { "data-storage-path": attrs.storagePath } : {}),
      },
    };
  },
});
