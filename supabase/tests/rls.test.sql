-- Kiểm thử RLS. Chạy sau migration + seed. Mỗi khối lỗi => exception => psql dừng (ON_ERROR_STOP).
\set ON_ERROR_STOP on

-- Tạo 2 người dùng staff + 1 người dùng đăng nhập không có vai trò
insert into auth.users (id, email, raw_app_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@example.com', '{"role":"admin"}'),
  ('00000000-0000-0000-0000-0000000000e1', 'editor@example.com', '{"role":"editor"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'nobody@example.com', '{}');

do $$ begin
  assert (select count(*) from public.profiles) = 2, 'trigger phải tạo đúng 2 profile (admin, editor)';
end $$;

-- Một dự án nháp + một dự án hẹn giờ đăng ở tương lai, mỗi cái 1 ảnh
insert into public.projects (id, title, slug, status) values
  ('00000000-0000-0000-0000-00000000d001', 'Nháp', 'du-an-nhap', 'draft');
insert into public.projects (id, title, slug, status, published_at) values
  ('00000000-0000-0000-0000-00000000d002', 'Hẹn giờ', 'du-an-hen-gio', 'published', now() + interval '1 day');
insert into public.project_images (project_id, storage_path) values
  ('00000000-0000-0000-0000-00000000d001', 'projects/x/y'),
  ('00000000-0000-0000-0000-00000000d002', 'projects/x/z');
insert into public.comments (id, project_id, author_name, author_email, content) values
  ('00000000-0000-0000-0000-0000000c0001', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'Chờ duyệt', 'a@b.c', 'chưa duyệt');

-- ========================= KHÁCH (anon) =========================
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$ begin
  assert (select count(*) from public.projects) = 6, 'anon chỉ thấy 6 dự án đã đăng';
  assert (select count(*) from public.project_images where project_id in
    ('00000000-0000-0000-0000-00000000d001','00000000-0000-0000-0000-00000000d002')) = 0, 'anon không thấy ảnh dự án nháp/hẹn giờ';
  assert (select count(*) from public.comments) = 2, 'anon chỉ thấy bình luận đã duyệt';
  assert (select count(*) from public.categories) = 12, 'anon thấy 12 danh mục';
  assert (select count(*) from public.site_settings where key = 'notifications') = 0, 'anon không thấy cài đặt nội bộ';
end $$;

-- anon gửi bình luận (pending) và lead (consent = true): được
insert into public.comments (project_id, author_name, author_email, content, rating)
  values ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'Khách', 'k@x.vn', 'Đẹp quá', 5);
insert into public.leads (full_name, phone, consent, source) values ('Khách A', '0901234567', true, 'test');
-- trả lời một bình luận đã duyệt: được
insert into public.comments (project_id, parent_id, author_name, content)
  select project_id, id, 'Khách B', 'Trả lời' from public.comments where author_name = 'Thu Hà';

-- Các thao tác bị cấm: mỗi lệnh phải lỗi
do $$
declare
  stmts text[] := array[
    $q$select author_email from public.comments$q$,
    $q$select * from public.leads$q$,
    $q$select * from public.activity_logs$q$,
    $q$insert into public.comments (project_id, author_name, content, status) values ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4','x','y','approved')$q$,
    $q$insert into public.comments (project_id, author_name, content) values ('00000000-0000-0000-0000-00000000d001','x','vào dự án nháp')$q$,
    $q$insert into public.leads (full_name, phone, consent) values ('Không đồng ý', '0901234567', false)$q$,
    $q$insert into public.leads (full_name, phone, consent, status) values ('Tự đặt trạng thái', '0901234567', true, 'won')$q$,
    $q$insert into public.comments (project_id, parent_id, author_name, content) values ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '00000000-0000-0000-0000-0000000c0001', 'x', 'trả lời bình luận chưa duyệt')$q$,
    $q$insert into public.comments (project_id, author_name, content, is_admin_reply) values ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4','x','giả kiến trúc sư', true)$q$,
    $q$update public.projects set title = 'hack'$q$,
    $q$delete from public.categories$q$,
    $q$insert into public.site_settings (key, value_json) values ('x', '1')$q$,
    $q$insert into storage.objects (bucket_id, name) values ('project-images', 'x')$q$
  ];
  s text;
begin
  foreach s in array stmts loop
    begin
      execute s;
      raise exception 'LẼ RA PHẢI BỊ CHẶN: %', s;
    exception
      when insufficient_privilege then null;     -- thiếu quyền GRANT hoặc vi phạm RLS (42501)
      when others then
        if sqlerrm like 'LẼ RA PHẢI BỊ CHẶN%' then raise; end if;
    end;
  end loop;
end $$;
-- update/delete không có quyền RLS thì "thành công" nhưng 0 dòng: kiểm riêng
reset role;
do $$ begin
  assert not exists (select 1 from public.projects where title = 'hack'), 'anon không được sửa dự án';
  assert (select count(*) from public.categories) = 12, 'anon không được xoá danh mục';
  assert (select count(*) from public.comments where author_name = 'Khách' and status = 'pending') = 1, 'bình luận của khách phải ở trạng thái pending';
end $$;

-- =================== ĐĂNG NHẬP NHƯNG KHÔNG CÓ VAI TRÒ ===================
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
do $$ begin
  assert (select count(*) from public.projects) = 6, 'user không vai trò chỉ thấy dự án đã đăng';
  assert (select count(*) from public.leads) = 0, 'user không vai trò không đọc được leads';
  assert (select count(*) from public.profiles) = 0, 'user không vai trò không thấy profiles';
end $$;
update public.projects set title = 'hack2';
reset role;
do $$ begin assert not exists (select 1 from public.projects where title = 'hack2'), 'user không vai trò không sửa được dự án'; end $$;

-- ========================= EDITOR =========================
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
do $$ begin
  assert (select count(*) from public.projects) = 8, 'editor thấy cả nháp + hẹn giờ';
  assert (select count(*) from public.leads) = 1, 'editor đọc được leads';
  assert (select count(*) from public.comments) = 5, 'editor thấy mọi bình luận';
  assert (select count(*) from public.site_settings) = 10, 'editor thấy mọi cài đặt';
end $$;
update public.projects set summary = 'editor sửa' where slug = 'du-an-nhap';
insert into public.activity_logs (user_id, action, entity, entity_id)
  values ('00000000-0000-0000-0000-0000000000e1', 'update', 'project', 'du-an-nhap');
insert into storage.objects (bucket_id, name) values ('project-images', 'projects/a/b-480.webp');
delete from public.projects where slug = 'du-an-nhap';               -- không được (chỉ admin)
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000e1';  -- không được
update public.site_settings set value_json = '{"hotline":"x"}' where key = 'contact';        -- không được
reset role;
do $$ begin
  assert (select summary from public.projects where slug = 'du-an-nhap') = 'editor sửa', 'editor sửa được dự án';
  assert exists (select 1 from public.projects where slug = 'du-an-nhap'), 'editor KHÔNG được xoá dự án';
  assert (select role from public.profiles where id = '00000000-0000-0000-0000-0000000000e1') = 'editor', 'editor KHÔNG tự nâng quyền';
  assert (select value_json->>'hotline' from public.site_settings where key = 'contact') = '093 266 27 06', 'editor KHÔNG sửa cài đặt';
end $$;

-- ========================= ADMIN =========================
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
update public.site_settings set value_json = value_json || '{"hotline":"093 266 27 06"}' where key = 'contact';
delete from public.projects where slug = 'du-an-nhap';
reset role;
do $$ begin
  assert not exists (select 1 from public.projects where slug = 'du-an-nhap'), 'admin xoá được dự án';
end $$;

select 'RLS: TẤT CẢ KIỂM THỬ ĐẠT' as result;
