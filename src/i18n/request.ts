import { getRequestConfig } from "next-intl/server";
import { defaultLocale } from "./config";

// Hiện chỉ có tiếng Việt. Khi thêm tiếng Anh: đọc locale từ cookie/đường dẫn
// rồi nạp messages/<locale>.json tương ứng.
export default getRequestConfig(async () => {
  const locale = defaultLocale;
  return {
    locale,
    timeZone: "Asia/Ho_Chi_Minh",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
