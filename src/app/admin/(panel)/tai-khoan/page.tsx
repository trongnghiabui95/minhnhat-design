import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { MfaCard, NameForm, PasswordForm } from "./account-forms";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const session = await requirePageRole("editor");
  return (
    <div className="max-w-3xl">
      <PageHeader title="Tài khoản & bảo mật" description={session.email ?? undefined} />
      <div className="grid gap-5">
        <NameForm initial={session.profile.full_name ?? ""} />
        <PasswordForm />
        <MfaCard />
      </div>
    </div>
  );
}
