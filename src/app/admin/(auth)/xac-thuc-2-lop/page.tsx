"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeAdminPath } from "@/lib/validation/auth";
import { buttonPrimaryClass, FormField, inputClass } from "@/components/admin/form-field";

function MfaForm() {
  const router = useRouter();
  const next = safeAdminPath(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    if (!/^\d{6}$/.test(code)) return setError("Nhập đủ 6 chữ số trong ứng dụng xác thực.");
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const totp = factors?.totp.find((f) => f.status === "verified");
    if (!totp) {
      setPending(false);
      return setError("Tài khoản chưa bật xác thực 2 lớp.");
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: totp.id, code });
    setPending(false);
    if (error) return setError("Mã không đúng hoặc đã hết hạn, thử lại.");
    router.replace(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {error && (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <FormField id="code" label="Mã 6 số">
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          autoFocus
          className={`${inputClass} text-center text-lg tracking-[0.4em]`}
        />
      </FormField>
      <button type="submit" disabled={pending} className={buttonPrimaryClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Xác nhận
      </button>
    </form>
  );
}

export default function MfaChallengePage() {
  return (
    <>
      <h1 className="font-heading text-lg font-normal tracking-brand-tight text-ink uppercase">Xác thực 2 lớp</h1>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Mở ứng dụng Google Authenticator (hoặc tương tự) và nhập mã.</p>
      <Suspense>
        <MfaForm />
      </Suspense>
    </>
  );
}
