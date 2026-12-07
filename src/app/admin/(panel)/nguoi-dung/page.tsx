import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { UsersManager, type AdminUserRow } from "./users-manager";

export const metadata: Metadata = { title: "Người dùng" };

export default async function UsersPage() {
  const session = await requirePageRole("admin");
  let users: AdminUserRow[] = [];
  let missingKey = false;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    missingKey = true;
  } else {
    const admin = createAdminClient();
    const [{ data: list }, { data: profiles }] = await Promise.all([
      admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
      admin.from("profiles").select("id, full_name, role"),
    ]);
    const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
    users = (list?.users ?? [])
      .map((u) => ({
        id: u.id,
        email: u.email ?? "",
        fullName: byId.get(u.id)?.full_name ?? (u.user_metadata?.full_name as string | undefined) ?? "",
        role: byId.get(u.id)?.role ?? null,
        lastSignIn: u.last_sign_in_at ?? null,
        invited: !u.email_confirmed_at,
        locked: Boolean((u as { banned_until?: string | null }).banned_until && new Date((u as { banned_until: string }).banned_until) > new Date()),
        createdAt: u.created_at,
      }))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  return (
    <>
      <PageHeader title="Người dùng" description="Admin: toàn quyền. Editor: viết và sửa dự án, xử lý bình luận và khách; không xoá dự án, không vào Cài đặt / Người dùng." />
      <UsersManager users={users} currentUserId={session.userId} missingKey={missingKey} />
    </>
  );
}
