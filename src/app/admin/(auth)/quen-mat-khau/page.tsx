"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { forgotPasswordAction } from "../actions";
import { buttonPrimaryClass, FormField, inputClass } from "@/components/admin/form-field";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(forgotPasswordAction, undefined);
  return (
    <>
      <h1 className="font-heading text-lg font-normal tracking-brand-tight text-ink uppercase">Quên mật khẩu</h1>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Nhập email tài khoản quản trị, chúng tôi gửi link đặt lại mật khẩu.</p>
      {state?.message ? (
        <p role="status" className="rounded-md bg-secondary px-3 py-3 text-sm text-ink">
          {state.message}
        </p>
      ) : (
        <form action={action} className="grid gap-5" noValidate>
          {state?.error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          )}
          <FormField id="email" label="Email" error={state?.fieldErrors?.email}>
            <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
          </FormField>
          <button type="submit" disabled={pending} className={buttonPrimaryClass}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Gửi link đặt lại
          </button>
        </form>
      )}
      <Link href="/admin/login" className="mt-6 block text-center text-sm text-ink-muted underline-offset-4 hover:underline">
        Quay lại đăng nhập
      </Link>
    </>
  );
}
