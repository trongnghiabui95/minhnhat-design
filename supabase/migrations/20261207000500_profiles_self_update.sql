-- =============================================================================
-- Prompt 7 – Người dùng tự sửa họ tên / ảnh đại diện của mình, KHÔNG tự đổi được vai trò.
-- =============================================================================

create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Chặn đổi vai trò nếu người sửa là người dùng thường (qua API) mà không phải admin.
-- SECURITY INVOKER để current_user là vai trò thật của request (anon / authenticated / service_role / postgres).
create or replace function public.profiles_guard_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Không được đổi id' using errcode = '42501';
  end if;
  if new.role is distinct from old.role
     and current_user in ('anon', 'authenticated')
     and not public.is_admin() then
    raise exception 'Chỉ admin được đổi vai trò' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.profiles_guard_role();
