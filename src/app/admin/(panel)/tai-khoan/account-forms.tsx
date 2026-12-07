"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { newPasswordSchema } from "@/lib/validation/auth";
import { buttonPrimaryClass, FormField, inputClass } from "@/components/admin/form-field";
import { updateMyNameAction } from "./actions";

const card = "rounded-lg border border-line bg-white p-5 sm:p-6";

export function NameForm({ initial }: { initial: string }) {
  const [pending, start] = useTransition();
  return (
    <form
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        const fullName = String(new FormData(e.currentTarget).get("fullName") ?? "");
        start(async () => {
          const r = await updateMyNameAction({ fullName });
          if (r.ok) toast.success(r.message);
          else toast.error(r.message);
        });
      }}
    >
      <h2 className="font-medium text-ink">Thông tin</h2>
      <div className="mt-4 grid gap-4 sm:max-w-sm">
        <FormField id="fullName" label="Họ tên hiển thị">
          <input id="fullName" name="fullName" defaultValue={initial} className={inputClass} />
        </FormField>
        <button type="submit" disabled={pending} className={`${buttonPrimaryClass} justify-self-start`}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Lưu
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <form
      className={card}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const parsed = newPasswordSchema.safeParse({ password: fd.get("password"), confirm: fd.get("confirm") });
        if (!parsed.success) {
          const fe: Record<string, string> = {};
          for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
          return setErrors(fe);
        }
        setErrors({});
        setPending(true);
        const { error } = await createClient().auth.updateUser({ password: parsed.data.password });
        setPending(false);
        if (error) {
          toast.error(
            error.code === "reauthentication_needed" || error.code === "insufficient_aal"
              ? "Vui lòng đăng nhập lại (hoặc xác thực 2 lớp) rồi đổi mật khẩu."
              : "Không đổi được mật khẩu.",
          );
          return;
        }
        form.reset();
        toast.success("Đã đổi mật khẩu.");
      }}
    >
      <h2 className="font-medium text-ink">Đổi mật khẩu</h2>
      <div className="mt-4 grid gap-4 sm:max-w-sm">
        <FormField id="password" label="Mật khẩu mới" error={errors.password} hint="Tối thiểu 10 ký tự">
          <input id="password" name="password" type="password" autoComplete="new-password" className={inputClass} />
        </FormField>
        <FormField id="confirm" label="Nhập lại" error={errors.confirm}>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" className={inputClass} />
        </FormField>
        <button type="submit" disabled={pending} className={`${buttonPrimaryClass} justify-self-start`}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Đổi mật khẩu
        </button>
      </div>
    </form>
  );
}

type Enroll = { factorId: string; qr: string; secret: string };

/** Bật / tắt xác thực 2 lớp (TOTP) bằng Google Authenticator, Authy... */
export function MfaCard() {
  const [loading, setLoading] = useState(true);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enroll, setEnroll] = useState<Enroll | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const { data } = await createClient().auth.mfa.listFactors();
    setFactorId(data?.totp.find((f) => f.status === "verified")?.id ?? null);
    setLoading(false);
  }
  useEffect(() => {
    refresh();
  }, []);

  async function start() {
    setBusy(true);
    const supabase = createClient();
    // Dọn các lần bật dở dang
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `MINHAT ${Date.now()}` });
    setBusy(false);
    if (error || !data) return toast.error("Không bật được xác thực 2 lớp.");
    setEnroll({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verify() {
    if (!enroll) return;
    setBusy(true);
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: enroll.factorId, code: code.trim() });
    setBusy(false);
    if (error) return toast.error("Mã không đúng, thử lại.");
    setEnroll(null);
    setCode("");
    toast.success("Đã bật xác thực 2 lớp.");
    refresh();
  }

  async function disable() {
    if (!factorId || !confirm("Tắt xác thực 2 lớp cho tài khoản này?")) return;
    setBusy(true);
    const { error } = await createClient().auth.mfa.unenroll({ factorId });
    setBusy(false);
    if (error) return toast.error("Không tắt được. Hãy đăng nhập lại bằng mã 2 lớp rồi thử lại.");
    toast.success("Đã tắt xác thực 2 lớp.");
    refresh();
  }

  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 font-medium text-ink">
        <ShieldCheck className="size-5 text-walnut-ink" strokeWidth={1.5} aria-hidden />
        Xác thực 2 lớp (khuyến nghị cho admin)
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Mỗi lần đăng nhập cần thêm mã 6 số từ ứng dụng Google Authenticator / Authy trên điện thoại.
      </p>
      {loading ? (
        <Loader2 className="mt-4 size-5 animate-spin text-ink-muted" aria-label="Đang tải" />
      ) : factorId ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">Đang bật</span>
          <button type="button" onClick={disable} disabled={busy} className="text-sm text-destructive underline underline-offset-4">
            Tắt xác thực 2 lớp
          </button>
        </div>
      ) : enroll ? (
        <div className="mt-4 grid gap-4 sm:max-w-sm">
          <p className="text-sm text-ink">1. Quét mã QR bằng ứng dụng xác thực:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enroll.qr} alt="Mã QR xác thực 2 lớp" className="size-44 rounded border border-line bg-white p-2" />
          <p className="text-xs break-all text-ink-muted">Hoặc nhập khoá: {enroll.secret}</p>
          <FormField id="mfa-code" label="2. Nhập mã 6 số hiện trong ứng dụng">
            <input
              id="mfa-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              className={inputClass}
            />
          </FormField>
          <button type="button" onClick={verify} disabled={busy} className={`${buttonPrimaryClass} justify-self-start`}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Xác nhận và bật
          </button>
        </div>
      ) : (
        <button type="button" onClick={start} disabled={busy} className={`${buttonPrimaryClass} mt-4`}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Bật xác thực 2 lớp
        </button>
      )}
    </section>
  );
}
