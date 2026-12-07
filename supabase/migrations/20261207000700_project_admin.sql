-- =============================================================================
-- Prompt 9 + 10 – Quản lý dự án & hình ảnh
-- =============================================================================

-- Kiến trúc sư phụ trách (hiện ở hộp thông tin trang chi tiết, Prompt 4)
alter table public.projects add column architect text;

-- Ảnh gốc chưa nén: lưu tạm ở bucket riêng tư để hàng đợi chép sang Google Drive (Prompt 16),
-- chép xong thì xoá khỏi Supabase để tiết kiệm dung lượng (gói Free 1 GB).
alter table public.project_images
  add column original_path text,     -- đường dẫn trong bucket project-originals (null khi đã chép xong)
  add column original_name text,     -- tên file gốc người dùng tải lên
  add column drive_file_id text;     -- id file trên Google Drive (Prompt 16)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-originals',
  'project-originals',
  false,
  15 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "storage_project_originals_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-originals' and (select public.is_staff()));

create policy "storage_project_originals_select"
  on storage.objects for select to authenticated
  using (bucket_id = 'project-originals' and (select public.is_staff()));

create policy "storage_project_originals_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'project-originals' and (select public.is_staff()));

-- Dung lượng Storage đã dùng (hiện ở đầu trang ảnh, giới hạn gói Free 1 GB). Chỉ staff.
create or replace function public.storage_usage()
returns table (bucket_id text, files bigint, bytes bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'Không có quyền' using errcode = '42501';
  end if;
  return query
    select o.bucket_id, count(*)::bigint, coalesce(sum((o.metadata ->> 'size')::bigint), 0)::bigint
    from storage.objects o
    where o.bucket_id in ('project-images', 'project-originals')
    group by o.bucket_id;
end;
$$;

-- File ảnh trong bucket không còn dòng project_images nào trỏ tới (tải lên dở dang, xoá sót).
create or replace function public.orphan_storage_objects()
returns table (name text, bytes bigint, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'Không có quyền' using errcode = '42501';
  end if;
  return query
    select o.name, coalesce((o.metadata ->> 'size')::bigint, 0), o.created_at
    from storage.objects o
    where o.bucket_id = 'project-images'
      and o.created_at < now() - interval '1 hour'   -- bỏ qua ảnh đang tải lên
      and not exists (
        select 1 from public.project_images i
        where o.name like i.storage_path || '-%'
      )
      and not exists (
        select 1 from public.categories c where c.image_url = o.name
      );
end;
$$;

revoke all on function public.storage_usage() from public;
revoke all on function public.orphan_storage_objects() from public;
grant execute on function public.storage_usage() to authenticated, service_role;
grant execute on function public.orphan_storage_objects() to authenticated, service_role;
