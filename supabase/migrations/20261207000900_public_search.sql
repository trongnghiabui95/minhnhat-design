-- =============================================================================
-- Prompt 3 – Tìm kiếm & bộ lọc dự án; Prompt 5/6 – giới hạn tần suất form công khai
-- =============================================================================

-- unaccent() không IMMUTABLE nên bọc lại để dùng trong biểu thức/index.
-- Thêm đ → d (unaccent không đổi chữ đ).
create or replace function public.vn_unaccent(t text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select replace(replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, t)), 'đ', 'd'), 'Đ', 'd');
$$;

-- Ngân sách dạng số (triệu đồng, mức trên) để lọc theo khoảng. budget_range vẫn là chữ hiển thị.
alter table public.projects add column budget_million integer check (budget_million is null or budget_million >= 0);

-- Điền cho dữ liệu mẫu: lấy số lớn nhất trong budget_range ("350 – 500 triệu" → 500, "1,2 – 1,8 tỷ" → 1800)
update public.projects p
set budget_million = sub.val
from (
  select id,
    case
      when budget_range ~* 'tỷ' then round(max_num * 1000)::int
      else round(max_num)::int
    end as val
  from (
    select id, budget_range,
      (select max(replace(m[1], ',', '.')::numeric) from regexp_matches(budget_range, '([0-9]+(?:[.,][0-9]+)?)', 'g') as m) as max_num
    from public.projects
    where budget_range is not null
  ) t
  where max_num is not null
) sub
where p.id = sub.id and p.budget_million is null;

-- Tìm & lọc dự án. SECURITY INVOKER: RLS vẫn áp dụng (khách chỉ thấy dự án đã đăng).
-- Trả về bảng projects nên PostgREST nhúng (embed) được ảnh bìa, danh mục.
create or replace function public.search_projects(
  p_q text default null,
  p_styles text[] default null,      -- slug phong cách (chọn nhiều, khớp bất kỳ)
  p_space text default null,         -- slug không gian
  p_building text default null,      -- slug danh mục loại công trình HOẶC chữ building_type
  p_area_min numeric default null,
  p_area_max numeric default null,
  p_budget_min integer default null, -- triệu đồng
  p_budget_max integer default null,
  p_year integer default null
)
returns setof public.projects
language sql
stable
set search_path = ''
as $$
  select p.*
  from public.projects p
  where
    (p_q is null or p_q = '' or not exists (
      -- mọi từ trong câu tìm đều phải xuất hiện (không dấu) trong tên / địa điểm / vật liệu / loại công trình
      select 1 from unnest(regexp_split_to_array(public.vn_unaccent(trim(p_q)), '\s+')) as w(word)
      where w.word <> '' and position(w.word in public.vn_unaccent(
        concat_ws(' ', p.title, p.location, p.building_type, array_to_string(p.materials, ' '), p.summary)
      )) = 0
    ))
    and (p_styles is null or cardinality(p_styles) = 0 or exists (
      select 1 from public.project_categories pc join public.categories c on c.id = pc.category_id
      where pc.project_id = p.id and c.type = 'style' and c.slug = any (p_styles)
    ))
    and (p_space is null or exists (
      select 1 from public.project_categories pc join public.categories c on c.id = pc.category_id
      where pc.project_id = p.id and c.type = 'space' and c.slug = p_space
    ))
    and (
      p_building is null
      or exists (
        select 1 from public.project_categories pc join public.categories c on c.id = pc.category_id
        where pc.project_id = p.id and c.type = 'building' and c.slug = p_building
      )
      or public.vn_unaccent(coalesce(p.building_type, '')) = public.vn_unaccent(replace(p_building, '-', ' '))
    )
    and (p_area_min is null or p.area_m2 >= p_area_min)
    and (p_area_max is null or p.area_m2 <= p_area_max)
    and (p_budget_min is null or p.budget_million >= p_budget_min)
    and (p_budget_max is null or p.budget_million <= p_budget_max)
    and (p_year is null or p.year = p_year);
$$;

grant execute on function public.vn_unaccent(text) to anon, authenticated, service_role;
grant execute on function public.search_projects(text, text[], text, text, numeric, numeric, integer, integer, integer) to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Giới hạn tần suất (form bình luận, liên hệ...): đếm theo khoá (vd. "comment:<ip>").
-- Chỉ server (service role) gọi.
-- -----------------------------------------------------------------------------
create table public.rate_limit_hits (
  id          bigint generated always as identity primary key,
  key         text not null,
  created_at  timestamptz not null default now()
);
create index rate_limit_hits_key_idx on public.rate_limit_hits (key, created_at desc);
alter table public.rate_limit_hits enable row level security;
revoke all on public.rate_limit_hits from anon, authenticated;
grant all on public.rate_limit_hits to service_role;

-- Trả về true nếu còn được phép (và ghi nhận lượt), false nếu đã vượt giới hạn.
create or replace function public.rate_limit_take(p_key text, p_limit integer, p_window interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.rate_limit_hits where created_at < now() - interval '1 day';
  select count(*) into v_count from public.rate_limit_hits where key = p_key and created_at > now() - p_window;
  if v_count >= p_limit then
    return false;
  end if;
  insert into public.rate_limit_hits (key) values (p_key);
  return true;
end;
$$;
revoke all on function public.rate_limit_take(text, integer, interval) from public, anon, authenticated;
grant execute on function public.rate_limit_take(text, integer, interval) to service_role;

-- Server tự tạo id cho khách đăng ký (để gửi thông báo đúng khách sau khi lưu)
grant insert (id) on public.leads to anon;
