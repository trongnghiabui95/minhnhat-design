import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

/** Khung chung cho đăng nhập / quên mật khẩu / đặt mật khẩu / xác thực 2 lớp. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-charcoal px-5 py-12">
      <Link href="/" className="flex flex-col items-center gap-4 text-silver" aria-label="Về trang chủ MINHAT Design">
        <LogoMark className="h-14" />
        <span className="font-heading text-sm tracking-brand-wide text-cream">MINHAT DESIGN</span>
      </Link>
      <div className="mt-10 w-full max-w-sm rounded-md bg-cream p-7 shadow-sm sm:p-8">{children}</div>
      <Link href="/" className="mt-8 text-sm text-silver hover:text-cream">
        ← Về trang web
      </Link>
    </main>
  );
}
