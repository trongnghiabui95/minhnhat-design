"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Lock, LockOpen, MailPlus } from "lucide-react";
import { toast } from "sonner";
import { FormField, inputClass } from "@/components/admin/form-field";
import { formatDateTime } from "@/lib/dates";
import type { UserRole } from "@/types/database";
import { cn } from "@/lib/utils";
import { inviteUserAction, setUserLockedAction, setUserRoleAction } from "./actions";

export interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: UserRole | null;
  lastSignIn: string | null;
  invited: boolean;
  locked: boolean;
  createdAt: string;
}

export function UsersManager({ users, currentUserId, missingKey }: { users: AdminUserRow[]; currentUserId: string; missingKey: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [form, setForm] = useState({ email: "", fullName: "", role: "editor" });

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.message ?? "Có lỗi");
      toast.success(r.message);
      after?.();
      router.refresh();
    });

  if (missingKey) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
        Cần thêm biến <code>SUPABASE_SERVICE_ROLE_KEY</code> (đánh dấu Secret) trên Netlify rồi deploy lại để quản lý người dùng.
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <form
        className="grid gap-4 rounded-lg border border-line bg-white p-5 md:grid-cols-[1fr_1fr_10rem_auto] md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => inviteUserAction(form), () => setForm({ email: "", fullName: "", role: "editor" }));
        }}
      >
        <FormField id="inv-email" label="Email">
          <input id="inv-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} required />
        </FormField>
        <FormField id="inv-name" label="Họ tên">
          <input id="inv-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputClass} required />
        </FormField>
        <FormField id="inv-role" label="Vai trò">
          <select id="inv-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
            <option value="editor">Biên tập viên</option>
            <option value="admin">Quản trị viên</option>
          </select>
        </FormField>
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-charcoal px-4 text-sm text-cream disabled:opacity-60">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <MailPlus className="size-4" />} Gửi lời mời
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-ink-muted">
            <tr>
              {["Người dùng", "Vai trò", "Đăng nhập gần nhất", "Trạng thái", ""].map((h, i) => (
                <th key={i} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const me = u.id === currentUserId;
              return (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <span className="block text-ink">
                      {u.fullName || "—"} {me && <span className="text-xs text-ink-muted">(bạn)</span>}
                    </span>
                    <span className="text-xs text-ink-muted">{u.email}</span>
                  </td>
                  <td className="px-4 py-3">
                    {u.role ? (
                      <select
                        aria-label={`Vai trò của ${u.email}`}
                        value={u.role}
                        disabled={me || pending}
                        onChange={(e) => run(() => setUserRoleAction(u.id, e.target.value))}
                        className={cn(inputClass, "h-8 w-40")}
                      >
                        <option value="editor">Biên tập viên</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                    ) : (
                      <span className="text-xs text-ink-muted">Không có quyền admin</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-muted">{u.lastSignIn ? formatDateTime(u.lastSignIn) : "Chưa đăng nhập"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs",
                        u.locked ? "bg-destructive/10 text-destructive" : u.invited ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800",
                      )}
                    >
                      {u.locked ? "Đã khoá" : u.invited ? "Đã mời, chờ nhận" : "Hoạt động"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!me && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => {
                          if (!u.locked && !confirm(`Khoá tài khoản ${u.email}? Người này sẽ không đăng nhập được.`)) return;
                          run(() => setUserLockedAction(u.id, !u.locked));
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-xs hover:border-charcoal"
                      >
                        {u.locked ? <LockOpen className="size-3.5" /> : <Lock className="size-3.5" />}
                        {u.locked ? "Mở khoá" : "Khoá"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
