-- =============================================================================
-- MINHAT Design – lược đồ cơ sở dữ liệu (Prompt 0 + Prompt 1)
-- Chạy trên Supabase (Postgres 15+). Tất cả bảng nằm trong schema public.
-- =============================================================================

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Kiểu liệt kê
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('admin', 'editor');
create type public.category_type as enum ('style', 'space', 'building');
create type public.project_status as enum ('draft', 'published', 'archived');
create type public.image_kind as enum ('gallery', 'before', 'after', 'floorplan');
create type public.comment_status as enum ('pending', 'approved', 'spam');
create type public.lead_status as enum ('new', 'contacted', 'quoted', 'won', 'lost');
create type public.sync_job_status as enum ('pending', 'processing', 'done', 'failed');

-- -----------------------------------------------------------------------------
-- Hàm dùng chung: tự cập nhật updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: thông tin người dùng quản trị (1-1 với auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        public.user_role not null default 'editor',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.profiles is 'Người quản trị website. Chỉ người có profile mới vào được /admin.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- categories: phong cách / không gian / loại công trình
-- -----------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 100),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type        public.category_type not null,
  description text,               -- đoạn giới thiệu (trang /phong-cach/[slug], Prompt 3 & 12)
  image_url   text,               -- ảnh đại diện (thẻ tròn ở trang chủ, Prompt 2 & 12)
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index categories_type_sort_idx on public.categories (type, sort_order);

-- -----------------------------------------------------------------------------
-- projects: dự án thiết kế
-- -----------------------------------------------------------------------------
create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 1 and 200),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary          text,
  content_json     jsonb,                 -- nội dung Tiptap
  cover_image_id   uuid,                  -- FK thêm sau khi có project_images
  location         text,
  area_m2          numeric(10, 2) check (area_m2 is null or area_m2 > 0),
  budget_range     text,
  year             smallint check (year is null or year between 1990 and 2100),
  building_type    text,
  client_brief     text,                  -- mong muốn của chủ nhà
  solution         text,                  -- giải pháp
  materials        text[] not null default '{}',
  color_palette    text[] not null default '{}',   -- mã hex, vd. '#3D342E'
  video_url        text,
  tour360_url      text,
  status           public.project_status not null default 'draft',
  is_featured      boolean not null default false,
  published_at     timestamptz,
  view_count       integer not null default 0 check (view_count >= 0),
  like_count       integer not null default 0 check (like_count >= 0),
  seo_title        text,
  seo_description  text,
  created_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint projects_color_palette_hex check (
    array_to_string(color_palette, ',') ~ '^(#[0-9A-Fa-f]{6}(,#[0-9A-Fa-f]{6})*)?$'
  )
);
create index projects_status_idx on public.projects (status);
create index projects_published_at_idx on public.projects (published_at desc);
create index projects_status_published_idx on public.projects (status, published_at desc);
create index projects_featured_idx on public.projects (is_featured) where is_featured;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Khi đăng (status -> published) mà chưa có published_at thì gán now().
create or replace function public.projects_set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

create trigger projects_set_published_at
  before insert or update of status on public.projects
  for each row execute function public.projects_set_published_at();

-- -----------------------------------------------------------------------------
-- project_categories: dự án – danh mục (nhiều-nhiều)
-- -----------------------------------------------------------------------------
create table public.project_categories (
  project_id  uuid not null references public.projects (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (project_id, category_id)
);
create index project_categories_category_idx on public.project_categories (category_id);

-- -----------------------------------------------------------------------------
-- project_images: ảnh của dự án
-- storage_path: "projects/<project_id>/<image_id>" (bản WebP -480/-1280/-2560 trong Storage)
--               hoặc URL đầy đủ (ảnh mẫu khi seed).
-- -----------------------------------------------------------------------------
create table public.project_images (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects (id) on delete cascade,
  storage_path  text not null,
  alt           text,
  caption       text,
  width         integer check (width is null or width > 0),
  height        integer check (height is null or height > 0),
  blurhash      text,
  sort_order    integer not null default 0,
  kind          public.image_kind not null default 'gallery',
  created_at    timestamptz not null default now()
);
create index project_images_project_sort_idx on public.project_images (project_id, sort_order);

alter table public.projects
  add constraint projects_cover_image_fk
  foreign key (cover_image_id) references public.project_images (id) on delete set null;
create index projects_cover_image_idx on public.projects (cover_image_id);

-- -----------------------------------------------------------------------------
-- image_hotspots: điểm chú thích trên ảnh
-- -----------------------------------------------------------------------------
create table public.image_hotspots (
  id           uuid primary key default gen_random_uuid(),
  image_id     uuid not null references public.project_images (id) on delete cascade,
  x_percent    numeric(5, 2) not null check (x_percent between 0 and 100),
  y_percent    numeric(5, 2) not null check (y_percent between 0 and 100),
  label        text not null check (char_length(label) between 1 and 120),
  description  text,
  product_url  text,
  created_at   timestamptz not null default now()
);
create index image_hotspots_image_idx on public.image_hotspots (image_id);

-- -----------------------------------------------------------------------------
-- comments: bình luận của khách (mặc định chờ duyệt)
-- -----------------------------------------------------------------------------
create table public.comments (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  parent_id       uuid references public.comments (id) on delete cascade,
  author_name     text not null check (char_length(author_name) between 1 and 80),
  author_email    text check (author_email is null or char_length(author_email) <= 254),
  content         text not null check (char_length(content) between 1 and 2000),
  rating          smallint check (rating is null or rating between 1 and 5),
  status          public.comment_status not null default 'pending',
  is_admin_reply  boolean not null default false,
  created_at      timestamptz not null default now()
);
create index comments_project_status_idx on public.comments (project_id, status, created_at);
create index comments_status_created_idx on public.comments (status, created_at desc);
create index comments_parent_idx on public.comments (parent_id);

-- -----------------------------------------------------------------------------
-- leads: khách đăng ký tư vấn
-- -----------------------------------------------------------------------------
create table public.leads (
  id                 uuid primary key default gen_random_uuid(),
  full_name          text not null check (char_length(full_name) between 1 and 100),
  phone              text not null check (phone ~ '^\+?[0-9 .-]{8,20}$'),
  email              text check (email is null or char_length(email) <= 254),
  message            text check (message is null or char_length(message) <= 4000),
  project_id         uuid references public.projects (id) on delete set null,
  ideabook_json      jsonb,
  budget_range       text,
  area_m2            numeric(10, 2) check (area_m2 is null or area_m2 > 0),
  source             text,                -- vd. 'home-cta', 'contact', 'project', 'estimator'
  status             public.lead_status not null default 'new',
  note               text,                -- ghi chú nội bộ
  consent            boolean not null default false,
  notified_email     boolean not null default false,
  notified_telegram  boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index leads_status_created_idx on public.leads (status, created_at desc);
create index leads_created_idx on public.leads (created_at desc);
create index leads_project_idx on public.leads (project_id);

create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- site_settings: cấu hình trang (key → JSON)
-- is_public = false cho dữ liệu nội bộ (danh sách nhận thông báo...), khách không đọc được.
-- -----------------------------------------------------------------------------
create table public.site_settings (
  key         text primary key check (key ~ '^[a-z0-9_]+$'),
  value_json  jsonb not null,
  is_public   boolean not null default true,
  updated_at  timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- activity_logs: nhật ký thao tác trong admin
-- -----------------------------------------------------------------------------
create table public.activity_logs (
  id          bigint generated always as identity primary key,
  user_id     uuid references public.profiles (id) on delete set null,
  action      text not null,     -- vd. 'create', 'update', 'publish', 'delete'
  entity      text not null,     -- vd. 'project', 'comment', 'lead'
  entity_id   text,
  created_at  timestamptz not null default now()
);
create index activity_logs_created_idx on public.activity_logs (created_at desc);

-- -----------------------------------------------------------------------------
-- sync_jobs: hàng đợi đồng bộ một chiều sang Google Drive (Prompt 16)
-- -----------------------------------------------------------------------------
create table public.sync_jobs (
  id          bigint generated always as identity primary key,
  type        text not null,     -- vd. 'project.upsert', 'image.copy', 'lead.append'
  payload     jsonb not null default '{}',
  status      public.sync_job_status not null default 'pending',
  attempts    smallint not null default 0,
  last_error  text,
  run_after   timestamptz not null default now(),   -- thử lại có chờ tăng dần
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index sync_jobs_queue_idx on public.sync_jobs (status, run_after) where status = 'pending';

create trigger sync_jobs_set_updated_at
  before update on public.sync_jobs
  for each row execute function public.set_updated_at();
