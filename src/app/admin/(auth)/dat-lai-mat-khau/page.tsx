"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { newPasswordSchema } from "@/lib/validation/auth";
import { buttonPrimaryClass, FormField, inputClass } from "@/components/admin/form-field";

/**
 * Đặt mật khẩu mới: sau khi bấm link "quên mật khẩu" hoặc link mời người dùng.
 * Link mời dạng #access_token=... được đổi thành phiên ngay trên trình duyệt.
 */
export default function SetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        history.replaceState(null, "", window.location.pathname);
        if (error) setError("Đường link đã hết hạn. Vui lòng yêu cầu link mới.");
      }
      const { data } = await supabase.auth.getUser();
      if (!data.user) setError("Đường link đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu link mới.");
      setReady(true);
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = newPasswordSchema.safeParse({ password: fd.get("password"), confirm: fd.get("confirm") });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
      setFieldErrors(fe);
      return;
    }
    setFieldErrors({});
    setPending(true);
    const { error } = await createClient().auth.updateUser({ password: parsed.data.password });
    setPending(false);
    if (error) {
      setError(
        error.code === "same_password" ? "Mật khẩu mới phải khác mật khẩu cũ." : "Không đặt được mật khẩu, vui lòng thử lại.",
      );
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <>
      <h1 className="font-heading text-lg font-normal tracking-brand-tight text-ink uppercase">Đặt mật khẩu</h1>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Mật khẩu tối thiểu 10 ký tự.</p>
      {error && (
        <p role="alert" className="mb-5 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <form onSubmit={onSubmit} className="grid gap-5" noValidate>
        <FormField id="password" label="Mật khẩu mới" error={fieldErrors.password}>
          <input id="password" name="password" type="password" autoComplete="new-password" className={inputClass} />
        </FormField>
        <FormField id="confirm" label="Nhập lại mật khẩu" error={fieldErrors.confirm}>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" className={inputClass} />
        </FormField>
        <button type="submit" disabled={!ready || pending} className={buttonPrimaryClass}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Lưu mật khẩu
        </button>
      </form>
    </>
  );
}
