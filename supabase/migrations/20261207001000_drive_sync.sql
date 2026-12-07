-- =============================================================================
-- Prompt 16 – Đồng bộ MỘT CHIỀU sang Google Drive (Sheet + ảnh gốc + bản sao lưu Excel)
-- =============================================================================

-- Kết nối Google của chủ doanh nghiệp (1 dòng). Chỉ server (service role) đọc/ghi.
create table public.google_connection (
  id                 smallint primary key default 1 check (id = 1),
  account_email      text,
  refresh_token_enc  text,              -- refresh token đã mã hoá AES-256-GCM (TOKEN_ENCRYPTION_KEY)
  scopes             text,
  root_folder_id     text,              -- "MINHAT Design - Du lieu website"
  images_folder_id   text,
  backup_folder_id   text,
  spreadsheet_id     text,
  sheet_ids          jsonb not null default '{}',   -- tên tab → sheetId
  project_folders    jsonb not null default '{}',   -- project_id → { folder_id, slug }
  last_sync_at       timestamptz,
  last_backup_at     timestamptz,
  connected_at       timestamptz,
  updated_at         timestamptz not null default now()
);
alter table public.google_connection enable row level security;
revoke all on public.google_connection from anon, authenticated;
grant all on public.google_connection to service_role;

create trigger google_connection_set_updated_at
  before update on public.google_connection
  for each row execute function public.set_updated_at();

-- Staff xem trạng thái kết nối (không lộ token) qua hàm này
create or replace function public.google_connection_status()
returns table (connected boolean, account_email text, root_folder_id text, spreadsheet_id text, last_sync_at timestamptz, last_backup_at timestamptz, connected_at timestamptz)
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
    select g.refresh_token_enc is not null, g.account_email, g.root_folder_id, g.spreadsheet_id, g.last_sync_at, g.last_backup_at, g.connected_at
    from public.google_connection g where g.id = 1;
end;
$$;
revoke all on function public.google_connection_status() from public;
grant execute on function public.google_connection_status() to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Xếp việc đồng bộ khi dữ liệu thay đổi (kể cả khách gửi form / bình luận).
-- Không trùng việc đang chờ cho cùng đối tượng. Chưa kết nối Google thì không xếp.
-- -----------------------------------------------------------------------------
create or replace function public.enqueue_sync(p_type text, p_payload jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.google_connection where id = 1 and refresh_token_enc is not null) then
    return;
  end if;
  if exists (
    select 1 from public.sync_jobs
    where status = 'pending' and type = p_type and payload ->> 'id' is not distinct from p_payload ->> 'id'
  ) then
    return;
  end if;
  insert into public.sync_jobs (type, payload) values (p_type, p_payload);
end;
$$;
revoke all on function public.enqueue_sync(text, jsonb) from public, anon, authenticated;
grant execute on function public.enqueue_sync(text, jsonb) to service_role;

create or replace function public.sync_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entity text := tg_argv[0];
  v_row jsonb;
begin
  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
    if v_entity = 'image' then
      perform public.enqueue_sync('image.delete', jsonb_build_object('id', old.id, 'drive_file_id', v_row ->> 'drive_file_id', 'project_id', v_row ->> 'project_id'));
    elsif v_entity = 'settings' then
      perform public.enqueue_sync('settings.upsert', jsonb_build_object('id', old.key));
    else
      perform public.enqueue_sync(v_entity || '.delete', jsonb_build_object('id', v_row ->> 'id'));
    end if;
    return old;
  end if;

  v_row := to_jsonb(new);
  if tg_op = 'UPDATE' then
    -- Bỏ qua thay đổi chỉ ở cột kỹ thuật / bộ đếm (tránh vòng lặp và hàng đợi quá dài)
    if v_entity = 'project' and (to_jsonb(new) - array['view_count', 'like_count', 'save_count', 'updated_at'])
                               = (to_jsonb(old) - array['view_count', 'like_count', 'save_count', 'updated_at']) then
      return new;
    end if;
    if v_entity = 'image' and (to_jsonb(new) - array['drive_file_id', 'original_path'])
                             = (to_jsonb(old) - array['drive_file_id', 'original_path']) then
      return new;
    end if;
    if v_entity = 'lead' and (to_jsonb(new) - array['notified_email', 'notified_telegram', 'updated_at'])
                            = (to_jsonb(old) - array['notified_email', 'notified_telegram', 'updated_at']) then
      return new;
    end if;
    -- Đổi slug dự án → đổi tên thư mục ảnh trên Drive
    if v_entity = 'project' and (v_row ->> 'slug') is distinct from (to_jsonb(old) ->> 'slug') then
      perform public.enqueue_sync('project.rename', jsonb_build_object('id', v_row ->> 'id', 'slug', v_row ->> 'slug'));
    end if;
  end if;

  if v_entity = 'settings' then
    perform public.enqueue_sync('settings.upsert', jsonb_build_object('id', new.key));
  else
    perform public.enqueue_sync(v_entity || '.upsert', jsonb_build_object('id', v_row ->> 'id'));
  end if;
  return new;
end;
$$;

create trigger sync_projects after insert or update or delete on public.projects
  for each row execute function public.sync_trigger('project');
create trigger sync_project_images after insert or update or delete on public.project_images
  for each row execute function public.sync_trigger('image');
create trigger sync_leads after insert or update or delete on public.leads
  for each row execute function public.sync_trigger('lead');
create trigger sync_comments after insert or update or delete on public.comments
  for each row execute function public.sync_trigger('comment');
create trigger sync_categories after insert or update or delete on public.categories
  for each row execute function public.sync_trigger('category');
create trigger sync_site_settings after insert or update or delete on public.site_settings
  for each row execute function public.sync_trigger('settings');
create trigger sync_profiles after insert or update or delete on public.profiles
  for each row execute function public.sync_trigger('user');

-- Lấy việc để xử lý (khoá dòng, không trùng khi nhiều tiến trình chạy cùng lúc)
create or replace function public.claim_sync_jobs(p_limit integer default 20)
returns setof public.sync_jobs
language sql
security definer
set search_path = ''
as $$
  update public.sync_jobs j set status = 'processing', attempts = j.attempts + 1
  where j.id in (
    select id from public.sync_jobs
    where status = 'pending' and run_after <= now() and type <> 'notify.lead'
    order by id
    limit p_limit
    for update skip locked
  )
  returning j.*;
$$;
revoke all on function public.claim_sync_jobs(integer) from public, anon, authenticated;
grant execute on function public.claim_sync_jobs(integer) to service_role;

-- Việc bị kẹt ở "processing" quá 10 phút (tiến trình chết giữa chừng) → trả về hàng đợi
create or replace function public.requeue_stuck_sync_jobs()
returns integer
language sql
security definer
set search_path = ''
as $$
  with r as (
    update public.sync_jobs set status = 'pending'
    where status = 'processing' and updated_at < now() - interval '10 minutes'
    returning 1
  )
  select count(*)::int from r;
$$;
revoke all on function public.requeue_stuck_sync_jobs() from public, anon, authenticated;
grant execute on function public.requeue_stuck_sync_jobs() to service_role;

-- -----------------------------------------------------------------------------
-- Prompt 15 – Theo dõi hạn mức gói Free: dung lượng DB (500 MB) và Storage (1 GB).
-- Staff (trang admin) hoặc service role (việc chạy đêm) gọi được.
-- -----------------------------------------------------------------------------
create or replace function public.free_tier_usage()
returns table (db_bytes bigint, storage_bytes bigint, storage_files bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff()
     and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role' then
    raise exception 'Không có quyền' using errcode = '42501';
  end if;
  return query
    select pg_database_size(current_database())::bigint,
           coalesce((select sum((o.metadata ->> 'size')::bigint) from storage.objects o), 0)::bigint,
           (select count(*) from storage.objects)::bigint;
end;
$$;
revoke all on function public.free_tier_usage() from public;
grant execute on function public.free_tier_usage() to authenticated, service_role;
