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
insert into public.leads (id, full_name, phone, consent, source) values (gen_random_uuid(), 'Khách A', '0901234567', true, 'test');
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
update public.profiles set full_name = 'Biên tập A' where id = '00000000-0000-0000-0000-0000000000e1';  -- được (tự sửa tên)
do $$ begin
  begin
    update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000e1';
    raise exception 'LẼ RA PHẢI BỊ CHẶN: editor tự nâng quyền';
  exception when insufficient_privilege then null;
  end;
end $$;
update public.profiles set full_name = 'hack' where id = '00000000-0000-0000-0000-0000000000a1';  -- không được (hồ sơ người khác)
update public.site_settings set value_json = '{"hotline":"x"}' where key = 'contact';        -- không được
reset role;
do $$ begin
  assert (select summary from public.projects where slug = 'du-an-nhap') = 'editor sửa', 'editor sửa được dự án';
  assert exists (select 1 from public.projects where slug = 'du-an-nhap'), 'editor KHÔNG được xoá dự án';
  assert (select role from public.profiles where id = '00000000-0000-0000-0000-0000000000e1') = 'editor', 'editor KHÔNG tự nâng quyền';
  assert (select full_name from public.profiles where id = '00000000-0000-0000-0000-0000000000e1') = 'Biên tập A', 'editor tự sửa được tên';
  assert (select full_name from public.profiles where id = '00000000-0000-0000-0000-0000000000a1') <> 'hack', 'editor không sửa được hồ sơ người khác';
  assert (select value_json->>'hotline' from public.site_settings where key = 'contact') = '093 266 27 06', 'editor KHÔNG sửa cài đặt';
end $$;

-- ========================= ADMIN =========================
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
update public.site_settings set value_json = value_json || '{"hotline":"093 266 27 06"}' where key = 'contact';
delete from public.projects where slug = 'du-an-nhap';
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000e1';  -- admin đổi vai trò người khác: được
reset role;
do $$ begin
  assert (select role from public.profiles where id = '00000000-0000-0000-0000-0000000000e1') = 'admin', 'admin đổi được vai trò';
  assert not exists (select 1 from public.projects where slug = 'du-an-nhap'), 'admin xoá được dự án';
end $$;

-- Thống kê: khách tăng lượt xem/thích/lưu qua RPC, không đọc/ghi bảng thống kê
set role anon;
select public.increment_project_view('1d13ffba-8778-5050-ab96-f7a69eb7a8b4');
select public.change_project_like('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 1);
select public.change_project_save('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 1);
do $$ begin
  assert public.change_project_like('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 5) is null, 'chỉ cho delta ±1';
  assert public.change_project_like('00000000-0000-0000-0000-00000000d002', 1) is null, 'không thích được dự án chưa đăng';
  begin
    perform * from public.project_view_stats;
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon đọc project_view_stats';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
do $$ begin
  assert (select views from public.project_view_stats where project_id = '1d13ffba-8778-5050-ab96-f7a69eb7a8b4') = 1, 'ghi lượt xem theo ngày';
  assert (select save_count from public.projects where id = '1d13ffba-8778-5050-ab96-f7a69eb7a8b4') = 1, 'tăng lượt lưu';
end $$;

-- Storage: thống kê dung lượng / ảnh mồ côi chỉ staff gọi được
insert into storage.objects (bucket_id, name, metadata, created_at) values
  ('project-images', 'projects/x/z-480.webp', '{"size": 1000}', now() - interval '2 hours'),
  ('project-images', 'projects/x/mo-coi-480.webp', '{"size": 500}', now() - interval '2 hours');
set role anon;
do $$ begin
  begin
    perform * from public.storage_usage();
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon xem dung lượng';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
do $$ begin
  assert (select bytes from public.storage_usage() where bucket_id = 'project-images') = 1500, 'tính đúng dung lượng';
  assert (select count(*) from public.orphan_storage_objects()) = 1, 'chỉ 1 file mồ côi';
  assert (select name from public.orphan_storage_objects()) = 'projects/x/mo-coi-480.webp', 'đúng file mồ côi';
end $$;
reset role;

-- Tìm kiếm & lọc (chạy với quyền khách)
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$ begin
  assert (select count(*) from public.search_projects(p_q => 'nha pho')) = 2, 'tìm "nha pho" không dấu ra 2 nhà phố';
  assert (select count(*) from public.search_projects(p_q => 'Japandi thu duc')) = 1, 'nhiều từ: mọi từ phải khớp';
  assert (select count(*) from public.search_projects(p_q => 'go soi')) >= 1, 'tìm theo vật liệu "gỗ sồi"';
  assert (select count(*) from public.search_projects(p_styles => array['japandi','indochine'])) = 2, 'lọc nhiều phong cách';
  assert (select count(*) from public.search_projects(p_space => 'phong-tam')) = 3, 'lọc không gian';
  assert (select count(*) from public.search_projects(p_building => 'biet-thu')) = 2, 'lọc loại công trình theo chữ';
  assert (select count(*) from public.search_projects(p_area_min => 100, p_area_max => 300)) = 2, 'lọc diện tích';
  assert (select count(*) from public.search_projects(p_budget_max => 500)) = 2, 'lọc ngân sách';
  assert (select count(*) from public.search_projects(p_year => 2024)) = 2, 'lọc năm';
  assert (select count(*) from public.search_projects()) = 6, 'khách không thấy dự án nháp/hẹn giờ qua hàm tìm';
  begin
    perform public.rate_limit_take('x', 1, '1 minute');
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon gọi rate_limit_take';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set role service_role;
do $$ begin
  assert public.rate_limit_take('comment:1.2.3.4', 3, '10 minutes');
  assert public.rate_limit_take('comment:1.2.3.4', 3, '10 minutes');
  assert public.rate_limit_take('comment:1.2.3.4', 3, '10 minutes');
  assert not public.rate_limit_take('comment:1.2.3.4', 3, '10 minutes'), 'lần thứ 4 trong 10 phút bị chặn';
end $$;
reset role;

-- login_attempts: khách và người đăng nhập không đụng được
set role anon;
do $$ begin
  begin
    perform * from public.login_attempts;
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon đọc login_attempts';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.record_login_attempt('a@b.c', '1.1.1.1', false);
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon gọi record_login_attempt';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
-- service role: ghi 5 lần sai → bị khoá
set role service_role;
select public.record_login_attempt('x@y.z', '9.9.9.9', false) from generate_series(1, 5);
do $$ begin
  assert (select by_email_ip from public.login_failures('X@y.z', '9.9.9.9')) = 5, 'đếm đúng 5 lần sai (không phân biệt hoa thường)';
  assert (select by_email_ip from public.login_failures('x@y.z', '8.8.8.8')) = 0, 'IP khác không bị tính';
end $$;
select public.record_login_attempt('x@y.z', '9.9.9.9', true);
do $$ begin
  assert (select by_email_ip from public.login_failures('x@y.z', '9.9.9.9')) = 0, 'đăng nhập đúng thì đặt lại bộ đếm';
end $$;
reset role;

-- Blog: khách chỉ thấy bài đã đăng, editor viết được, chỉ admin xoá
insert into public.posts (title, slug, status) values ('Bài nháp', 'bai-nhap', 'draft'), ('Bài đăng', 'bai-dang', 'published');
set role anon;
do $$ begin assert (select count(*) from public.posts) = 1, 'khách chỉ thấy bài đã đăng'; end $$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
insert into public.posts (title, slug) values ('Bài editor', 'bai-editor');
delete from public.posts where slug = 'bai-nhap';
reset role;
do $$ begin
  assert exists (select 1 from public.posts where slug = 'bai-editor'), 'editor viết được bài';
  assert (select published_at from public.posts where slug = 'bai-dang') is not null, 'đăng bài thì có ngày đăng';
end $$;

-- Đồng bộ Drive: chưa kết nối thì không xếp việc; kết nối rồi thì trigger tự xếp, không trùng
delete from public.sync_jobs;
insert into public.leads (id, full_name, phone, consent) values (gen_random_uuid(), 'Chưa kết nối', '0901234567', true);
do $$ begin assert (select count(*) from public.sync_jobs) = 0, 'chưa kết nối Google: không xếp việc'; end $$;
insert into public.google_connection (id, refresh_token_enc) values (1, 'x');
set role anon;
insert into public.leads (id, full_name, phone, consent) values ('00000000-0000-0000-0000-0000000001ea', 'Khách đồng bộ', '0901234567', true);
reset role;
do $$ begin
  assert (select count(*) from public.sync_jobs where type = 'lead.upsert' and payload->>'id' = '00000000-0000-0000-0000-0000000001ea') = 1, 'khách gửi form → xếp việc lead.upsert';
end $$;
update public.leads set status = 'contacted' where id = '00000000-0000-0000-0000-0000000001ea';
update public.leads set notified_telegram = true where id = '00000000-0000-0000-0000-0000000001ea';
do $$ begin
  assert (select count(*) from public.sync_jobs where type = 'lead.upsert') = 1, 'không trùng việc đang chờ';
end $$;
update public.projects set view_count = view_count + 1 where slug = 'can-ho-japandi-thu-duc';
do $$ begin assert (select count(*) from public.sync_jobs where type = 'project.upsert') = 0, 'tăng lượt xem không xếp việc'; end $$;
update public.projects set slug = 'can-ho-japandi-thu-duc-2' where slug = 'can-ho-japandi-thu-duc';
do $$ begin
  assert (select count(*) from public.sync_jobs where type = 'project.rename') = 1, 'đổi slug → đổi tên thư mục';
  assert (select count(*) from public.sync_jobs where type = 'project.upsert') = 1, 'đổi slug → cập nhật dòng dự án';
end $$;
update public.site_settings set value_json = value_json where key = 'contact';
do $$ begin assert (select count(*) from public.sync_jobs where type = 'settings.upsert' and payload->>'id' = 'contact') = 1, 'đổi cài đặt → xếp việc'; end $$;
set role service_role;
do $$ begin
  assert (select count(*) from public.claim_sync_jobs(2)) = 2, 'lấy 2 việc';
  assert (select count(*) from public.sync_jobs where status = 'processing') = 2, 'đánh dấu đang xử lý';
end $$;
reset role;
set role anon;
do $$ begin
  begin
    perform * from public.google_connection;
    raise exception 'LẼ RA PHẢI BỊ CHẶN: anon đọc google_connection';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

select 'RLS: TẤT CẢ KIỂM THỬ ĐẠT' as result;
