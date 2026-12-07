-- =============================================================================
-- MINHAT Design – Storage (bucket project-images) và tạo profile khi mời người dùng
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Bucket ảnh dự án: công khai để đọc (ảnh hiển thị trên web), chỉ staff được ghi.
-- Giới hạn loại và kích thước file ngay trong bucket (Supabase Free: 1 GB tổng).
-- Bản lưu trên web là WebP đã nén (480/1280/2560px); ảnh gốc nằm ở Google Drive.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  15 * 1024 * 1024,
  array['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- staff tải lên
create policy "storage_project_images_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (select public.is_staff()));

-- staff sửa
create policy "storage_project_images_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'project-images' and (select public.is_staff()))
  with check (bucket_id = 'project-images' and (select public.is_staff()));

-- staff xoá
create policy "storage_project_images_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (select public.is_staff()));

-- Bucket public đã cho đọc qua URL công khai; policy này cho phép staff liệt kê file trong admin.
-- staff liệt kê
create policy "storage_project_images_select"
  on storage.objects for select to authenticated
  using (bucket_id = 'project-images' and (select public.is_staff()));

-- -----------------------------------------------------------------------------
-- Tự tạo profile khi admin mời người dùng mới.
-- Vai trò lấy từ app_metadata.role (chỉ service role đặt được, người dùng không tự sửa được).
-- Người dùng không có role hợp lệ => không có profile => không vào được /admin.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := new.raw_app_meta_data ->> 'role';
begin
  if v_role in ('admin', 'editor') then
    insert into public.profiles (id, full_name, role)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
      v_role::public.user_role
    )
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
