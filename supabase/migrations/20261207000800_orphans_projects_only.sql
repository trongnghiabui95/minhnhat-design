-- Prompt 12 – Ảnh danh mục (categories/...) và logo đối tác (partners/...) dùng chung bucket:
-- chỉ xét file mồ côi trong thư mục projects/ (ảnh dự án).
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
      and o.name like 'projects/%'
      and o.created_at < now() - interval '1 hour'   -- bỏ qua ảnh đang tải lên
      and not exists (
        select 1 from public.project_images i
        where o.name like i.storage_path || '-%'
      );
end;
$$;
