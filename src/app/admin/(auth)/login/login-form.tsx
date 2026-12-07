"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction } from "../actions";
import { buttonPrimaryClass, FormField, inputClass } from "@/components/admin/form-field";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const err = state?.fieldErrors ?? {};

  return (
    <form action={action} className="grid gap-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      {(state?.error || notice) && (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state?.error ?? notice}
        </p>
      )}
      <FormField id="email" label="Email" error={err.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state?.email}
          key={state?.email}
          required
          aria-invalid={!!err.email}
          className={inputClass}
        />
      </FormField>
      <FormField id="password" label="Mật khẩu" error={err.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={!!err.password}
          className={inputClass}
        />
      </FormField>
      <button type="submit" disabled={pending} className={buttonPrimaryClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Đăng nhập
      </button>
      <Link href="/admin/quen-mat-khau" className="text-center text-sm text-ink-muted underline-offset-4 hover:underline">
        Quên mật khẩu?
      </Link>
    </form>
  );
}
