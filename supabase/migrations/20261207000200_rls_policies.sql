-- =============================================================================
-- MINHAT Design – phân quyền (GRANT + Row Level Security)
--
-- Nguyên tắc (Prompt 0):
--   * Khách (anon) chỉ đọc dự án 'published' và bình luận 'approved'.
--   * Khách chỉ được INSERT comments (luôn 'pending') và leads.
--   * Mọi thao tác khác chỉ admin/editor. Editor viết/sửa; chỉ admin được xoá,
--     quản lý người dùng và cài đặt.
--   * Service role (chỉ ở server) bỏ qua RLS: dùng cho hàng đợi đồng bộ, mời người dùng.
--
-- Lưu ý: tắt "Allow new users to sign up" trong Supabase Auth (không có đăng ký
-- công khai). Người dùng đăng nhập nhưng không có profile được đối xử như khách.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Hàm kiểm tra vai trò (security definer để đọc profiles không vướng RLS)
-- -----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role in ('admin', 'editor') from public.profiles where id = (select auth.uid())), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role = 'admin' from public.profiles where id = (select auth.uid())), false);
$$;

revoke all on function public.current_user_role() from public;
revoke all on function public.is_staff() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.current_user_role() to anon, authenticated, service_role;
grant execute on function public.is_staff() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Dự án khách được xem: đã đăng và tới giờ đăng (hỗ trợ hẹn giờ đăng ở Prompt 9).
create or replace function public.is_project_visible(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id
      and p.status = 'published'
      and p.published_at is not null
      and p.published_at <= now()
  );
$$;
revoke all on function public.is_project_visible(uuid) from public;
grant execute on function public.is_project_visible(uuid) to anon, authenticated, service_role;

-- Bình luận cha phải đã duyệt và cùng dự án (dùng hàm để policy không tự tham chiếu bảng comments).
create or replace function public.is_approved_comment(p_comment_id uuid, p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.comments c
    where c.id = p_comment_id and c.project_id = p_project_id and c.status = 'approved'
  );
$$;
revoke all on function public.is_approved_comment(uuid, uuid) from public;
grant execute on function public.is_approved_comment(uuid, uuid) to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- GRANT: thu hồi quyền mặc định rồi cấp đúng phần cần, kể cả theo cột
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- Khách: đọc nội dung công khai (RLS lọc tiếp theo dòng)
grant select on public.categories, public.projects, public.project_categories,
  public.project_images, public.image_hotspots, public.site_settings
  to anon, authenticated;

-- Bình luận: khách KHÔNG đọc được email người bình luận
grant select (id, project_id, parent_id, author_name, content, rating, status, is_admin_reply, created_at)
  on public.comments to anon;
-- Khách chỉ gửi được các cột này; status/is_admin_reply luôn lấy mặc định
grant insert (project_id, parent_id, author_name, author_email, content, rating)
  on public.comments to anon;
grant insert (full_name, phone, email, message, project_id, ideabook_json, budget_range, area_m2, source, consent)
  on public.leads to anon;

-- Người đã đăng nhập: đủ quyền bảng, RLS quyết định (chỉ admin/editor qua được)
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- -----------------------------------------------------------------------------
-- Bật RLS cho mọi bảng
-- -----------------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.projects           enable row level security;
alter table public.project_categories enable row level security;
alter table public.project_images     enable row level security;
alter table public.image_hotspots     enable row level security;
alter table public.comments           enable row level security;
alter table public.leads              enable row level security;
alter table public.site_settings      enable row level security;
alter table public.activity_logs      enable row level security;
alter table public.sync_jobs          enable row level security;

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
-- tự xem hồ sơ của mình hoặc staff xem tất cả
create policy "profiles_select"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

-- chỉ admin thêm
create policy "profiles_insert"
  on public.profiles for insert to authenticated
  with check ((select public.is_admin()));

-- chỉ admin sửa (vai trò, thông tin)
create policy "profiles_update"
  on public.profiles for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- chỉ admin xoá
create policy "profiles_delete"
  on public.profiles for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- categories
-- -----------------------------------------------------------------------------
-- ai cũng xem được
create policy "categories_select"
  on public.categories for select to anon, authenticated
  using (true);

-- staff thêm
create policy "categories_insert"
  on public.categories for insert to authenticated
  with check ((select public.is_staff()));

-- staff sửa
create policy "categories_update"
  on public.categories for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- chỉ admin xoá
create policy "categories_delete"
  on public.categories for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- projects
-- -----------------------------------------------------------------------------
-- khách xem dự án đã đăng, staff xem tất cả
create policy "projects_select"
  on public.projects for select to anon, authenticated
  using (
    (status = 'published' and published_at is not null and published_at <= now())
    or (select public.is_staff())
  );

-- staff thêm
create policy "projects_insert"
  on public.projects for insert to authenticated
  with check ((select public.is_staff()));

-- staff sửa
create policy "projects_update"
  on public.projects for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- chỉ admin xoá hẳn
create policy "projects_delete"
  on public.projects for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- project_categories, project_images, image_hotspots: theo dự án
-- -----------------------------------------------------------------------------
-- xem theo dự án
create policy "project_categories_select"
  on public.project_categories for select to anon, authenticated
  using (public.is_project_visible(project_id) or (select public.is_staff()));

-- staff ghi
create policy "project_categories_all"
  on public.project_categories for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- xem theo dự án
create policy "project_images_select"
  on public.project_images for select to anon, authenticated
  using (public.is_project_visible(project_id) or (select public.is_staff()));

-- staff ghi
create policy "project_images_all"
  on public.project_images for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- xem theo dự án của ảnh
create policy "image_hotspots_select"
  on public.image_hotspots for select to anon, authenticated
  using (
    (select public.is_staff())
    or exists (
      select 1 from public.project_images i
      where i.id = image_id and public.is_project_visible(i.project_id)
    )
  );

-- staff ghi
create policy "image_hotspots_all"
  on public.image_hotspots for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- -----------------------------------------------------------------------------
-- comments
-- -----------------------------------------------------------------------------
-- khách xem bình luận đã duyệt, staff xem tất cả
create policy "comments_select"
  on public.comments for select to anon, authenticated
  using (
    (status = 'approved' and public.is_project_visible(project_id))
    or (select public.is_staff())
  );

-- khách gửi bình luận chờ duyệt
create policy "comments_insert_public"
  on public.comments for insert to anon, authenticated
  with check (
    status = 'pending'
    and is_admin_reply = false
    and public.is_project_visible(project_id)
    and (parent_id is null or public.is_approved_comment(parent_id, project_id))
  );

-- staff thêm trả lời
create policy "comments_insert_staff"
  on public.comments for insert to authenticated
  with check ((select public.is_staff()));

-- staff duyệt / sửa
create policy "comments_update"
  on public.comments for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- staff xoá
create policy "comments_delete"
  on public.comments for delete to authenticated
  using ((select public.is_staff()));

-- -----------------------------------------------------------------------------
-- leads (khách KHÔNG đọc được, kể cả dòng mình vừa gửi: insert không dùng .select())
-- -----------------------------------------------------------------------------
-- khách gửi đăng ký (bắt buộc đồng ý liên hệ)
create policy "leads_insert_public"
  on public.leads for insert to anon, authenticated
  with check (
    consent = true
    and status = 'new'
    and note is null
    and notified_email = false
    and notified_telegram = false
  );

-- staff xem
create policy "leads_select"
  on public.leads for select to authenticated
  using ((select public.is_staff()));

-- staff cập nhật trạng thái, ghi chú
create policy "leads_update"
  on public.leads for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- chỉ admin xoá
create policy "leads_delete"
  on public.leads for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- site_settings
-- -----------------------------------------------------------------------------
-- khách xem mục công khai, staff xem tất cả
create policy "site_settings_select"
  on public.site_settings for select to anon, authenticated
  using (is_public or (select public.is_staff()));

-- chỉ admin ghi
create policy "site_settings_all"
  on public.site_settings for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- activity_logs: staff xem và ghi log của chính mình; không sửa/xoá
-- -----------------------------------------------------------------------------
-- staff xem
create policy "activity_logs_select"
  on public.activity_logs for select to authenticated
  using ((select public.is_staff()));

-- staff ghi log của mình
create policy "activity_logs_insert"
  on public.activity_logs for insert to authenticated
  with check ((select public.is_staff()) and user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- sync_jobs: staff xem và tạo việc; xử lý hàng đợi dùng service role
-- -----------------------------------------------------------------------------
-- staff xem
create policy "sync_jobs_select"
  on public.sync_jobs for select to authenticated
  using ((select public.is_staff()));

-- staff tạo việc
create policy "sync_jobs_insert"
  on public.sync_jobs for insert to authenticated
  with check ((select public.is_staff()));

-- admin sửa (thử lại)
create policy "sync_jobs_update"
  on public.sync_jobs for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- admin xoá
create policy "sync_jobs_delete"
  on public.sync_jobs for delete to authenticated
  using ((select public.is_admin()));
