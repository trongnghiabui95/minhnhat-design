-- =============================================================================
-- Prompt 13 – Blog đơn giản (bài viết cảm hứng), cùng trình soạn thảo với dự án.
-- =============================================================================
create table public.posts (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 1 and 200),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt          text,
  content_json     jsonb,
  cover_path       text,            -- ảnh bìa: đường dẫn Storage (posts/<id>) hoặc URL
  cover_alt        text,
  status           public.project_status not null default 'draft',
  published_at     timestamptz,
  seo_title        text,
  seo_description  text,
  created_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index posts_status_published_idx on public.posts (status, published_at desc);

create trigger posts_set_updated_at before update on public.posts
  for each row execute function public.set_updated_at();
create trigger posts_set_published_at before insert or update of status on public.posts
  for each row execute function public.projects_set_published_at();

alter table public.posts enable row level security;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;

create policy "posts_select" on public.posts for select to anon, authenticated
  using ((status = 'published' and published_at is not null and published_at <= now()) or (select public.is_staff()));
create policy "posts_insert" on public.posts for insert to authenticated with check ((select public.is_staff()));
create policy "posts_update" on public.posts for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "posts_delete" on public.posts for delete to authenticated using ((select public.is_admin()));
