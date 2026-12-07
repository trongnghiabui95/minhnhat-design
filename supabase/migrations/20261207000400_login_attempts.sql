-- =============================================================================
-- Prompt 7 – Giới hạn đăng nhập sai: tối đa 5 lần / 15 phút cho mỗi (email + IP) và mỗi IP.
-- Chỉ service role (server) được gọi; trình duyệt không đọc/ghi được bảng này.
-- =============================================================================

create table public.login_attempts (
  id          bigint generated always as identity primary key,
  email       text not null,
  ip          text not null,
  success     boolean not null,
  created_at  timestamptz not null default now()
);
create index login_attempts_email_ip_idx on public.login_attempts (email, ip, created_at desc);
create index login_attempts_ip_idx on public.login_attempts (ip, created_at desc);

alter table public.login_attempts enable row level security;
-- Không có policy nào: anon/authenticated không truy cập được; service role bỏ qua RLS.
revoke all on public.login_attempts from anon, authenticated;
grant all on public.login_attempts to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Số lần sai gần đây (sau lần đăng nhập đúng gần nhất) cho email+IP, và cho riêng IP.
create or replace function public.login_failures(p_email text, p_ip text, p_window interval default interval '15 minutes')
returns table (by_email_ip integer, by_ip integer, retry_after timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with recent as (
    select * from public.login_attempts
    where created_at > now() - p_window and (ip = p_ip)
  ),
  last_ok as (
    select max(created_at) as t from recent where success and email = lower(p_email)
  )
  select
    (select count(*)::int from recent, last_ok
      where not success and email = lower(p_email) and (last_ok.t is null or created_at > last_ok.t)),
    (select count(*)::int from recent where not success),
    (select min(created_at) + p_window from recent where not success);
$$;

revoke all on function public.login_failures(text, text, interval) from public, anon, authenticated;
grant execute on function public.login_failures(text, text, interval) to service_role;

-- Dọn bản ghi cũ hơn 1 ngày (gọi kèm khi ghi lần thử mới).
create or replace function public.record_login_attempt(p_email text, p_ip text, p_success boolean)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.login_attempts where created_at < now() - interval '1 day';
  insert into public.login_attempts (email, ip, success) values (lower(p_email), p_ip, p_success);
$$;

revoke all on function public.record_login_attempt(text, text, boolean) from public, anon, authenticated;
grant execute on function public.record_login_attempt(text, text, boolean) to service_role;
