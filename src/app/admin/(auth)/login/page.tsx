import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

const NOTICES: Record<string, string> = {
  forbidden: "Tài khoản này không có quyền vào trang quản trị.",
  config: "Website chưa được nối với Supabase (thiếu biến môi trường).",
  link: "Đường link đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu link mới.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="font-heading text-lg font-normal tracking-brand-tight text-ink uppercase">Đăng nhập quản trị</h1>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Dành cho quản trị viên và biên tập viên.</p>
      <LoginForm next={sp.next} notice={sp.error ? NOTICES[sp.error] : undefined} />
    </>
  );
}
