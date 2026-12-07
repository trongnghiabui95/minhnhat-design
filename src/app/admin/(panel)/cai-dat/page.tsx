import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isTelegramConfigured } from "@/lib/notify/telegram";
import { SettingsForms } from "./settings-forms";

export const metadata: Metadata = { title: "Trang & Cài đặt" };

export default async function SettingsPage() {
  await requirePageRole("admin");
  const supabase = await createClient();
  const [{ data: rows }, { data: projects }] = await Promise.all([
    supabase.from("site_settings").select("key, value_json"),
    supabase.from("projects").select("slug, title").eq("status", "published").order("title"),
  ]);
  const settings = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value_json]));
  return (
    <>
      <PageHeader title="Trang & Cài đặt" description="Thông tin hiển thị trên website và nơi nhận thông báo. Chỉ admin sửa được." />
      <SettingsForms settings={settings} projects={projects ?? []} telegramReady={isTelegramConfigured()} />
    </>
  );
}
