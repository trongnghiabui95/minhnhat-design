import { AdminShell } from "@/components/admin/admin-shell";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole("editor");
  const supabase = await createClient();

  // Huy hiệu số lượng trên sidebar
  const [leads, comments] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  return (
    <AdminShell
      user={{
        name: session.profile.full_name || session.email || "Quản trị",
        email: session.email,
        role: session.profile.role,
        avatarUrl: session.profile.avatar_url,
      }}
      badges={{ leads: leads.count ?? 0, comments: comments.count ?? 0 }}
    >
      {children}
    </AdminShell>
  );
}
