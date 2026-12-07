-- =============================================================================
-- Prompt 8 (+ dùng ở Prompt 4, 5) – Thống kê lượt xem theo ngày, lượt lưu, lượt thích.
-- Khách gọi RPC để tăng số đếm; không được ghi trực tiếp vào bảng.
-- =============================================================================

alter table public.projects add column save_count integer not null default 0 check (save_count >= 0);

-- Lượt xem theo ngày (giờ Việt Nam) cho biểu đồ 30 ngày
create table public.project_view_stats (
  project_id  uuid not null references public.projects (id) on delete cascade,
  day         date not null,
  views       integer not null default 0 check (views >= 0),
  primary key (project_id, day)
);
create index project_view_stats_day_idx on public.project_view_stats (day);

alter table public.project_view_stats enable row level security;
revoke all on public.project_view_stats from anon, authenticated;
grant select on public.project_view_stats to authenticated;
grant all on public.project_view_stats to service_role;

create policy "project_view_stats_select"
  on public.project_view_stats for select to authenticated
  using ((select public.is_staff()));

-- Tăng lượt xem (chống đếm trùng 24 giờ bằng cookie ở phía web, Prompt 4)
create or replace function public.increment_project_view(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_project_visible(p_project_id) then
    return;
  end if;
  update public.projects set view_count = view_count + 1 where id = p_project_id;
  insert into public.project_view_stats (project_id, day, views)
  values (p_project_id, (now() at time zone 'Asia/Ho_Chi_Minh')::date, 1)
  on conflict (project_id, day) do update set views = public.project_view_stats.views + 1;
end;
$$;

-- Thích / bỏ thích (delta = 1 hoặc -1), không cần đăng nhập (Prompt 5). Trả về số mới.
create or replace function public.change_project_like(p_project_id uuid, p_delta integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if p_delta not in (1, -1) or not public.is_project_visible(p_project_id) then
    return null;
  end if;
  update public.projects set like_count = greatest(0, like_count + p_delta)
  where id = p_project_id
  returning like_count into v_count;
  return v_count;
end;
$$;

-- Lưu / bỏ lưu vào bộ sưu tập ý tưởng (delta = 1 hoặc -1). Trả về số mới.
create or replace function public.change_project_save(p_project_id uuid, p_delta integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if p_delta not in (1, -1) or not public.is_project_visible(p_project_id) then
    return null;
  end if;
  update public.projects set save_count = greatest(0, save_count + p_delta)
  where id = p_project_id
  returning save_count into v_count;
  return v_count;
end;
$$;

revoke all on function public.increment_project_view(uuid) from public;
revoke all on function public.change_project_like(uuid, integer) from public;
revoke all on function public.change_project_save(uuid, integer) from public;
grant execute on function public.increment_project_view(uuid) to anon, authenticated, service_role;
grant execute on function public.change_project_like(uuid, integer) to anon, authenticated, service_role;
grant execute on function public.change_project_save(uuid, integer) to anon, authenticated, service_role;
