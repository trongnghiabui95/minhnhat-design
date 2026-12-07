-- =============================================================================
-- MINHAT Design – dữ liệu mẫu (chạy sau migration: supabase db reset, hoặc dán vào SQL Editor)
-- Ảnh mẫu từ Unsplash (giấy phép Unsplash, dùng miễn phí) – thay bằng ảnh dự án thật sau.
-- Số liệu, cảm nhận khách hàng, đơn giá là DỮ LIỆU MẪU: chủ doanh nghiệp sửa trong /admin/cai-dat.
-- Tài khoản admin: chạy `npm run seed:admin` (đọc ADMIN_EMAIL / ADMIN_PASSWORD).
-- =============================================================================

begin;

-- Danh mục: 6 phong cách + 6 không gian
insert into public.categories (id, name, slug, type, description, image_url, sort_order) values
  ('18235987-b0d3-5280-9ffc-27322aadfab5', 'Hiện đại', 'hien-dai', 'style', 'Đường nét gọn, mảng khối rõ, vật liệu kính – kim loại – gỗ công nghiệp; ưu tiên công năng và ánh sáng tự nhiên.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2560&h=1707&q=80', 1),
  ('035dca5e-a3e2-5094-a52c-c94b546ad4ee', 'Japandi', 'japandi', 'style', 'Giao thoa Nhật Bản và Bắc Âu: tông màu đất ấm, gỗ sáng, đồ nội thất thấp, tối giản mà vẫn ấm cúng.', 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=2560&h=1707&q=80', 2),
  ('aa6aca4b-b603-52a2-b582-503f17a2a493', 'Indochine', 'indochine', 'style', 'Phong cách Đông Dương: gạch bông, mây tre, gỗ tối màu, xanh rêu – vàng nghệ, hoài niệm mà sang trọng.', 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=2560&h=1707&q=80', 3),
  ('b681941d-328f-5545-a5f7-fec4e13bd1b0', 'Bắc Âu', 'bac-au', 'style', 'Scandinavian: nền trắng, gỗ sồi sáng, vải dệt mộc, nhiều cây xanh; sáng sủa và dễ sống.', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2560&h=1707&q=80', 4),
  ('0d4e0aea-139d-5e89-a78a-8a2acfe7c7a8', 'Tân cổ điển', 'tan-co-dien', 'style', 'Phào chỉ, đối xứng, đá marble và đèn chùm, tinh giản từ cổ điển để hợp nhịp sống hiện đại.', 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=2560&h=1707&q=80', 5),
  ('90f80f08-864f-5e61-88df-63cc9a72d3b0', 'Wabi-sabi', 'wabi-sabi', 'style', 'Vẻ đẹp của sự mộc mạc, không hoàn hảo: tường vôi, gỗ thô, gốm thủ công, ánh sáng dịu.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2560&h=1707&q=80', 6),
  ('1919f00c-13fc-5aca-ab09-014194899399', 'Phòng khách', 'phong-khach', 'space', null, 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2560&h=1707&q=80', 1),
  ('341fba2d-0e69-582a-80c8-5e1b35c62734', 'Phòng ngủ', 'phong-ngu', 'space', null, 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?auto=format&fit=crop&w=2560&h=1707&q=80', 2),
  ('31b8b1e8-a955-555f-a399-65fcefdd7eef', 'Bếp & phòng ăn', 'bep-phong-an', 'space', null, 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=2560&h=1707&q=80', 3),
  ('fcfb5f81-69b7-5e8b-901e-4a07cb8a9ea9', 'Phòng tắm', 'phong-tam', 'space', null, 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=2560&h=1707&q=80', 4),
  ('8eca741b-501f-509d-8a09-7993e2c2246a', 'Phòng làm việc', 'phong-lam-viec', 'space', null, 'https://images.unsplash.com/photo-1600494603989-9650cf6ddd3d?auto=format&fit=crop&w=2560&h=1707&q=80', 5),
  ('d342ea31-9b52-5c94-8160-f4c45fd6184e', 'Mặt tiền & sân vườn', 'mat-tien-san-vuon', 'space', null, 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=2560&h=1707&q=80', 6)
on conflict (id) do nothing;

-- Dự án mẫu (đã đăng)
insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'Căn hộ Japandi 85m² – Thủ Đức', 'can-ho-japandi-thu-duc', 'Căn hộ 2 phòng ngủ cho gia đình trẻ, tông gỗ sồi và vải lanh, tối giản nhưng ấm áp.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Căn hộ nằm ở tầng cao, đón nắng buổi sáng. Chúng tôi giữ nguyên ưu điểm này bằng rèm voan mỏng và mặt sàn sáng màu."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Ý tưởng chủ đạo"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Japandi là cầu nối giữa sự tĩnh tại của Nhật Bản và tính tiện nghi của Bắc Âu. Mỗi món đồ đều có lý do để hiện diện."}]}, {"type": "blockquote", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Ít đồ hơn, nhưng mỗi món đều được chọn kỹ."}]}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Hệ tủ âm tường kịch trần giúp toàn bộ đồ đạc của gia đình được cất gọn, mặt tiền tủ phẳng sơn cùng màu tường để hoà vào không gian."}]}]}'::jsonb, 'TP. Thủ Đức, TP. Hồ Chí Minh', 85, '350 – 500 triệu', 2025, 'Căn hộ chung cư',
  'Gia chủ là cặp vợ chồng trẻ có một bé nhỏ, muốn căn hộ gọn gàng, dễ dọn dẹp, nhiều chỗ cất đồ và cảm giác thư thái sau giờ làm.', 'Mở thông phòng khách – bếp, dùng tủ âm tường kịch trần để giấu đồ; bảng màu be – nâu đất – xanh rêu nhạt; đèn ánh sáng vàng 2700K tạo cảm giác ấm.', array['Gỗ sồi tự nhiên','Vải lanh','Sơn hiệu ứng vôi','Gạch terrazzo','Mây đan']::text[], array['#E8E1D6','#C9B79C','#8A6A4C','#6F7A62']::text[], 'published', true, now() - interval '12 days', 86, 8,
  'Căn hộ Japandi 85m² – Thủ Đức | MINHAT Design', 'Căn hộ 2 phòng ngủ cho gia đình trẻ, tông gỗ sồi và vải lanh, tối giản nhưng ấm áp.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('7e28c75b-9aa5-55bb-a011-b19d693665d8', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách tông be với ghế bành bọc vải bouclé', 'Phòng khách tông be với ghế bành bọc vải bouclé', 2560, 1707, 1, 'gallery'),
  ('15306603-4d55-504e-8f8e-612483305b2e', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?auto=format&fit=crop&w=2560&h=1707&q=80', 'Giường bệ gỗ thấp trong phòng ngủ master', 'Giường bệ gỗ thấp trong phòng ngủ master', 2560, 1707, 2, 'gallery'),
  ('042180d4-1b4b-59e0-8414-535fe931761c', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1616627561839-074385245ff6?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ phụ ấm áp với chăn màu đất', 'Phòng ngủ phụ ấm áp với chăn màu đất', 2560, 1707, 3, 'gallery'),
  ('041c725c-9eae-5572-882d-f9d3c6c5e478', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc thư giãn với đèn mây đan', null, 2560, 1707, 4, 'gallery'),
  ('d1956ec8-f735-5daf-9792-98a74ff3ebd9', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=2560&h=1707&q=80', 'Sofa xám nhạt và bàn trà gỗ tròn', null, 2560, 1707, 5, 'gallery'),
  ('3f427c96-f688-58bf-9ead-475c23e73879', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc đọc sách tối giản', null, 2560, 1707, 6, 'gallery'),
  ('9ee3ee90-bb78-51d6-b567-baa97367f467', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng tắm trắng với cây xanh', null, 2560, 1707, 7, 'gallery')
on conflict (id) do nothing;
update public.projects set cover_image_id = '7e28c75b-9aa5-55bb-a011-b19d693665d8' where id = '1d13ffba-8778-5050-ab96-f7a69eb7a8b4';
insert into public.project_categories (project_id, category_id) values
  ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '035dca5e-a3e2-5094-a52c-c94b546ad4ee'),
  ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '341fba2d-0e69-582a-80c8-5e1b35c62734'),
  ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '31b8b1e8-a955-555f-a399-65fcefdd7eef'),
  ('1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'fcfb5f81-69b7-5e8b-901e-4a07cb8a9ea9')
on conflict do nothing;

insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('94a22bed-9b1b-51f7-a67c-f70457de150d', 'Nhà phố hiện đại 4 tầng – Gò Vấp', 'nha-pho-hien-dai-go-vap', 'Nhà phố 5x12m, 4 tầng, giếng trời xuyên suốt và cầu thang gỗ treo làm điểm nhấn.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Ngôi nhà cũ tối và bí ở giữa. Bài toán đầu tiên là đưa ánh sáng và gió vào sâu trong lòng nhà."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Giếng trời và cầu thang"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Cầu thang gỗ treo không cổ bậc cho phép ánh sáng từ giếng trời đi xuyên qua bốn tầng."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Mặt tiền"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Hệ lam nhôm vân gỗ vừa che nắng chiều vừa tạo sự riêng tư mà vẫn giữ được tầm nhìn từ trong ra."}]}]}'::jsonb, 'Quận Gò Vấp, TP. Hồ Chí Minh', 240, '1,2 – 1,8 tỷ', 2024, 'Nhà phố',
  'Gia đình ba thế hệ cần không gian riêng cho từng người nhưng vẫn gắn kết; nhà ống thiếu sáng ở giữa.', 'Đặt giếng trời phía sau cầu thang, dùng bậc thang gỗ treo thoáng để ánh sáng đi xuống tầng trệt; mặt tiền lam gỗ chắn nắng hướng Tây.', array['Lam nhôm vân gỗ','Kính cường lực','Gỗ óc chó','Đá granite','Thép sơn tĩnh điện']::text[], array['#F2F0EC','#3D342E','#8A6A4C','#9FA3A6']::text[], 'published', true, now() - interval '40 days', 170, 15,
  'Nhà phố hiện đại 4 tầng – Gò Vấp | MINHAT Design', 'Nhà phố 5x12m, 4 tầng, giếng trời xuyên suốt và cầu thang gỗ treo làm điểm nhấn.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('e2362f63-25f7-52e0-aef4-b6ca0d197a5c', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=2560&h=1707&q=80', 'Mặt tiền nhà phố với lam gỗ', 'Mặt tiền nhà phố với lam gỗ', 2560, 1707, 1, 'gallery'),
  ('8b592023-0cdf-53a9-8419-9d759b964aba', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách thông tầng với vách gỗ', 'Phòng khách thông tầng với vách gỗ', 2560, 1707, 2, 'gallery'),
  ('4094cc79-2db3-5d1a-ad88-8e681454767b', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách – bếp liên thông ra sân sau', 'Phòng khách – bếp liên thông ra sân sau', 2560, 1707, 3, 'gallery'),
  ('86c858fb-1306-57ef-8c18-929c51f65874', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=2560&h=1707&q=80', 'Cầu thang gỗ treo cạnh giếng trời', null, 2560, 1707, 4, 'gallery'),
  ('f31e0c90-3ca2-5446-a8f1-e2e6d6bf3106', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ tầng 3 hướng ra ban công', null, 2560, 1707, 5, 'gallery'),
  ('4f815f11-7907-5e7e-bcb2-16d298576b05', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=2560&h=1707&q=80', 'Bếp trắng với đảo bếp', null, 2560, 1707, 6, 'gallery'),
  ('b86400fe-04d4-57cb-b5eb-c468f10e0184', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng tắm kính trong suốt', null, 2560, 1707, 7, 'gallery'),
  ('f603fdb8-cdae-5895-83b6-61f1ae101917', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=2560&h=1707&q=80', 'Hiện trạng phòng khách trước cải tạo', null, 2560, 1707, 8, 'before'),
  ('b3edb0fe-df38-5f6e-9e1e-962d10734254', '94a22bed-9b1b-51f7-a67c-f70457de150d', 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách sau cải tạo', null, 2560, 1707, 9, 'after')
on conflict (id) do nothing;
update public.projects set cover_image_id = 'e2362f63-25f7-52e0-aef4-b6ca0d197a5c' where id = '94a22bed-9b1b-51f7-a67c-f70457de150d';
insert into public.project_categories (project_id, category_id) values
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', '18235987-b0d3-5280-9ffc-27322aadfab5'),
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', 'd342ea31-9b52-5c94-8160-f4c45fd6184e'),
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', '31b8b1e8-a955-555f-a399-65fcefdd7eef'),
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', '341fba2d-0e69-582a-80c8-5e1b35c62734'),
  ('94a22bed-9b1b-51f7-a67c-f70457de150d', 'fcfb5f81-69b7-5e8b-901e-4a07cb8a9ea9')
on conflict do nothing;

insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('9701d69a-c344-58fa-812a-09672041dc12', 'Biệt thự Indochine – Đà Lạt', 'biet-thu-indochine-da-lat', 'Biệt thự nghỉ dưỡng mang tinh thần Đông Dương: xanh rêu, mây tre, gốm và gạch bông.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Đà Lạt se lạnh quanh năm, nên vật liệu ấm và màu sẫm được ưu tiên."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Bảng màu Đông Dương"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Xanh rêu, nâu gỗ và vàng nhạt tạo nên nền chung; gốm và tranh là điểm nhấn kể chuyện."}]}, {"type": "blockquote", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Một ngôi nhà để chậm lại."}]}]}]}'::jsonb, 'TP. Đà Lạt, Lâm Đồng', 320, '2 – 3 tỷ', 2024, 'Biệt thự',
  'Gia chủ yêu văn hoá xưa, muốn một ngôi nhà nghỉ cuối tuần gợi nhớ Đà Lạt những năm 1930 nhưng tiện nghi hiện đại.', 'Tường xanh rêu kết hợp tranh khung đen, đèn mây đan và gạch bông hoa văn; đồ gỗ sẫm màu cân bằng bằng vải sáng.', array['Gạch bông','Mây tre đan','Gỗ gõ đỏ','Gốm Bát Tràng','Đá mài']::text[], array['#2F4A3F','#D8C3A5','#7A4E2D','#E9E4DA']::text[], 'published', true, now() - interval '75 days', 275, 23,
  'Biệt thự Indochine – Đà Lạt | MINHAT Design', 'Biệt thự nghỉ dưỡng mang tinh thần Đông Dương: xanh rêu, mây tre, gốm và gạch bông.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('d6734547-88cd-54f0-b941-3bb8a3bcc805', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách tường xanh rêu và sofa da bò', 'Phòng khách tường xanh rêu và sofa da bò', 2560, 1707, 1, 'gallery'),
  ('3b0b1d59-6567-5ce9-abf1-432670c74098', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc phòng khách với đèn mây đan', 'Góc phòng khách với đèn mây đan', 2560, 1707, 2, 'gallery'),
  ('8bdd28ff-6a82-562e-8442-b479c5bcc930', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=2560&h=1707&q=80', 'Tủ console gỗ và gương tròn', 'Tủ console gỗ và gương tròn', 2560, 1707, 3, 'gallery'),
  ('4642a370-3098-52f7-af14-7bc8fd1e00fd', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1617103996702-96ff29b1c467?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng sinh hoạt với thảm hoa văn', null, 2560, 1707, 4, 'gallery'),
  ('e82a00bf-5534-5e8d-904f-6fb09185adbe', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1600494603989-9650cf6ddd3d?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng làm việc tường xanh lá', null, 2560, 1707, 5, 'gallery'),
  ('c546387e-edc5-57e0-9402-621080a3eb2b', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ăn với ghế nhung xanh', null, 2560, 1707, 6, 'gallery'),
  ('8f11f748-8766-5579-bb70-7e45e9f54fae', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=2560&h=1707&q=80', 'Bếp trắng gạch lục giác', null, 2560, 1707, 7, 'gallery'),
  ('fad3b2ff-d910-5f11-a164-36757afee1a5', '9701d69a-c344-58fa-812a-09672041dc12', 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng tắm bồn đứng', null, 2560, 1707, 8, 'gallery')
on conflict (id) do nothing;
update public.projects set cover_image_id = 'd6734547-88cd-54f0-b941-3bb8a3bcc805' where id = '9701d69a-c344-58fa-812a-09672041dc12';
insert into public.project_categories (project_id, category_id) values
  ('9701d69a-c344-58fa-812a-09672041dc12', 'aa6aca4b-b603-52a2-b582-503f17a2a493'),
  ('9701d69a-c344-58fa-812a-09672041dc12', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('9701d69a-c344-58fa-812a-09672041dc12', '31b8b1e8-a955-555f-a399-65fcefdd7eef'),
  ('9701d69a-c344-58fa-812a-09672041dc12', '8eca741b-501f-509d-8a09-7993e2c2246a'),
  ('9701d69a-c344-58fa-812a-09672041dc12', 'fcfb5f81-69b7-5e8b-901e-4a07cb8a9ea9')
on conflict do nothing;

insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('3fe005c2-7c54-5749-912e-4344152bb380', 'Căn hộ Bắc Âu 70m² – Hà Đông', 'can-ho-bac-au-ha-dong', 'Căn hộ sáng sủa cho người trẻ độc thân: nền trắng, gỗ sáng, nhiều cây xanh.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Diện tích không lớn nên mọi món đồ đều nhẹ về thị giác: chân thanh mảnh, màu sáng, ít chi tiết."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Ánh sáng là vật liệu chính"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Cửa sổ lớn được giữ thoáng, rèm vải mỏng màu kem giúp nắng Hà Nội dịu hơn vào mùa hè."}]}]}'::jsonb, 'Quận Hà Đông, Hà Nội', 70, '250 – 350 triệu', 2025, 'Căn hộ chung cư',
  'Gia chủ làm việc tại nhà, cần góc làm việc yên tĩnh và không gian tiếp bạn bè cuối tuần.', 'Bố trí phòng khách mở với sofa module, kệ tranh và cây xanh lớn; phòng ngủ phụ thành phòng làm việc kiêm phòng khách.', array['Gỗ sồi trắng','Vải nỉ','Sơn trắng mờ','Sàn gỗ kỹ thuật']::text[], array['#FFFFFF','#E5DED3','#B8B2AC','#4E5D4A']::text[], 'published', true, now() - interval '5 days', 65, 6,
  'Căn hộ Bắc Âu 70m² – Hà Đông | MINHAT Design', 'Căn hộ sáng sủa cho người trẻ độc thân: nền trắng, gỗ sáng, nhiều cây xanh.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('dfc20e87-4f9c-5703-8cff-f438ef809dae', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách sáng với nhiều cây xanh', 'Phòng khách sáng với nhiều cây xanh', 2560, 1707, 1, 'gallery'),
  ('fb380c7e-8a2e-541a-8427-0af829f2ac4c', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc ghế bành vàng và tranh tối giản', 'Góc ghế bành vàng và tranh tối giản', 2560, 1707, 2, 'gallery'),
  ('a01fe671-7aa1-551b-ad4d-d26fc16fcd50', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ với cây treo và đèn mây', 'Phòng ngủ với cây treo và đèn mây', 2560, 1707, 3, 'gallery'),
  ('ecab447f-4793-55e3-8edc-97358a6f764e', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc console vàng và ghế cam', null, 2560, 1707, 4, 'gallery'),
  ('74daed1e-0e1d-54c4-856e-970acb8a2661', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2560&h=1707&q=80', 'Sofa góc và tường tranh', null, 2560, 1707, 5, 'gallery'),
  ('9ef1437f-9b38-56be-83f6-160ae17292c8', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc ăn cạnh cửa sổ', null, 2560, 1707, 6, 'gallery'),
  ('9945b27f-c65a-5af9-bda4-05a3535f2f36', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ trắng tối giản', null, 2560, 1707, 7, 'gallery'),
  ('f1e8292a-5d8d-548a-8dbd-ef296ea93e95', '3fe005c2-7c54-5749-912e-4344152bb380', 'https://images.unsplash.com/photo-1616137466211-f939a420be84?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng sinh hoạt có lò sưởi', null, 2560, 1707, 8, 'gallery')
on conflict (id) do nothing;
update public.projects set cover_image_id = 'dfc20e87-4f9c-5703-8cff-f438ef809dae' where id = '3fe005c2-7c54-5749-912e-4344152bb380';
insert into public.project_categories (project_id, category_id) values
  ('3fe005c2-7c54-5749-912e-4344152bb380', 'b681941d-328f-5545-a5f7-fec4e13bd1b0'),
  ('3fe005c2-7c54-5749-912e-4344152bb380', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('3fe005c2-7c54-5749-912e-4344152bb380', '341fba2d-0e69-582a-80c8-5e1b35c62734'),
  ('3fe005c2-7c54-5749-912e-4344152bb380', '31b8b1e8-a955-555f-a399-65fcefdd7eef')
on conflict do nothing;

insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('0e1e8749-8989-525b-8c5a-c1523d528f77', 'Biệt thự tân cổ điển – Thảo Điền', 'biet-thu-tan-co-dien-thao-dien', 'Biệt thự sân vườn với phào chỉ tinh giản, đá marble và đèn pha lê.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Tân cổ điển không phải là sao chép cổ điển, mà là chắt lọc tỷ lệ và nhịp điệu của nó."}]}, {"type": "heading", "attrs": {"level": 2}, "content": [{"type": "text", "text": "Tỷ lệ và đối xứng"}]}, {"type": "paragraph", "content": [{"type": "text", "text": "Mọi trục nhìn chính trong nhà đều đối xứng, giúp không gian trang trọng mà không cần nhiều trang trí."}]}]}'::jsonb, 'Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh', 450, '3 – 5 tỷ', 2023, 'Biệt thự',
  'Gia chủ muốn sự sang trọng, bề thế để tiếp khách nhưng không nặng nề, rườm rà.', 'Giữ hệ phào chỉ và bố cục đối xứng, giảm hoa văn; bảng màu kem – xám ấm – đồng; trần giật cấp ô cờ cho phòng khách.', array['Đá marble','Phào PU sơn','Gỗ sồi','Đồng thau','Vải nhung']::text[], array['#F4EFE6','#CFC6B8','#8C7B65','#B08D57']::text[], 'published', false, now() - interval '120 days', 410, 35,
  'Biệt thự tân cổ điển – Thảo Điền | MINHAT Design', 'Biệt thự sân vườn với phào chỉ tinh giản, đá marble và đèn pha lê.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('8e19ff61-1592-5ec9-98d3-4e12edf4ffbb', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách trần ô cờ và kệ âm tường', 'Phòng khách trần ô cờ và kệ âm tường', 2560, 1707, 1, 'gallery'),
  ('9f931c82-1786-59c1-86ea-57248c763808', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách nhìn ra cửa kính lớn', 'Phòng khách nhìn ra cửa kính lớn', 2560, 1707, 2, 'gallery'),
  ('5347afc0-64df-5174-b96b-31abb086ec59', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ master với đầu giường chần nút', 'Phòng ngủ master với đầu giường chần nút', 2560, 1707, 3, 'gallery'),
  ('492d5bd6-f48e-5760-b268-9d7f42e749ce', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ khách', null, 2560, 1707, 4, 'gallery'),
  ('e7cecaa1-c029-5bd2-a43f-6220121a80b6', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1617098900591-3f90928e8c54?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ đèn pha lê', null, 2560, 1707, 5, 'gallery'),
  ('07ba6cd6-ac3d-51fd-9b69-4a8785f16987', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ với ghế đôn cam', null, 2560, 1707, 6, 'gallery'),
  ('127a03c9-e7a3-59cd-98df-d3edbf046a0f', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng sinh hoạt tông xanh ngọc', null, 2560, 1707, 7, 'gallery'),
  ('cbcf5a86-1414-5ee2-bf51-31460ae11363', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=2560&h=1707&q=80', 'Mặt tiền và hồ bơi', null, 2560, 1707, 8, 'gallery'),
  ('ce52939d-7821-5c26-9b8f-10f3cb875262', '0e1e8749-8989-525b-8c5a-c1523d528f77', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng ngủ tường xám và đèn chùm', null, 2560, 1707, 9, 'gallery')
on conflict (id) do nothing;
update public.projects set cover_image_id = '8e19ff61-1592-5ec9-98d3-4e12edf4ffbb' where id = '0e1e8749-8989-525b-8c5a-c1523d528f77';
insert into public.project_categories (project_id, category_id) values
  ('0e1e8749-8989-525b-8c5a-c1523d528f77', '0d4e0aea-139d-5e89-a78a-8a2acfe7c7a8'),
  ('0e1e8749-8989-525b-8c5a-c1523d528f77', 'd342ea31-9b52-5c94-8160-f4c45fd6184e'),
  ('0e1e8749-8989-525b-8c5a-c1523d528f77', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('0e1e8749-8989-525b-8c5a-c1523d528f77', '341fba2d-0e69-582a-80c8-5e1b35c62734')
on conflict do nothing;

insert into public.projects (id, title, slug, summary, content_json, location, area_m2, budget_range, year, building_type,
  client_brief, solution, materials, color_palette, status, is_featured, published_at, view_count, like_count, seo_title, seo_description)
values ('9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'Nhà phố Wabi-sabi – Hội An', 'nha-pho-wabi-sabi-hoi-an', 'Ngôi nhà mộc với tường vôi, gỗ thô và khoảng sân trong đón gió sông.', '{"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Wabi-sabi trân trọng dấu vết thời gian: vết nứt nhỏ trên tường vôi, thớ gỗ không đều, men gốm chảy tự nhiên."}]}, {"type": "blockquote", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Không hoàn hảo, không trường cửu, không trọn vẹn – và vì thế mà đẹp."}]}]}]}'::jsonb, 'TP. Hội An, Quảng Nam', 180, '900 triệu – 1,3 tỷ', 2023, 'Nhà phố',
  'Gia chủ là nghệ nhân gốm, muốn ngôi nhà vừa là nơi ở vừa trưng bày tác phẩm, gần gũi thiên nhiên.', 'Tường hoàn thiện vôi thủ công, sàn xi măng mài, khoảng sân trong trồng cây bản địa; ánh sáng gián tiếp làm nổi bề mặt vật liệu.', array['Vôi thủ công','Xi măng mài','Gỗ thông tái chế','Gốm thủ công','Đá ong']::text[], array['#D9CFC1','#A69580','#6B5B4B','#EDE8E0']::text[], 'published', false, now() - interval '200 days', 650, 55,
  'Nhà phố Wabi-sabi – Hội An | MINHAT Design', 'Ngôi nhà mộc với tường vôi, gỗ thô và khoảng sân trong đón gió sông.')
on conflict (id) do nothing;
insert into public.project_images (id, project_id, storage_path, alt, caption, width, height, sort_order, kind) values
  ('9abc222b-f046-58f7-bff5-be49ddf0677d', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách tông đất và ghế đôn da', 'Phòng khách tông đất và ghế đôn da', 2560, 1707, 1, 'gallery'),
  ('59fef226-a56a-563b-8b21-68125d36072f', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=2560&h=1707&q=80', 'Mặt tiền ốp gỗ', 'Mặt tiền ốp gỗ', 2560, 1707, 2, 'gallery'),
  ('bebab6ad-1f0a-5bf1-b9ec-4c0474dab3b1', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2560&h=1707&q=80', 'Ngôi nhà về đêm', 'Ngôi nhà về đêm', 2560, 1707, 3, 'gallery'),
  ('7ad0aa68-07d7-57cf-83f4-f47104639265', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=2560&h=1707&q=80', 'Cầu thang mở nhìn ra hồ nước', null, 2560, 1707, 4, 'gallery'),
  ('bd78424c-7ddf-552f-92f2-4ce3de869eeb', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng sinh hoạt xám ấm', null, 2560, 1707, 5, 'gallery'),
  ('fe0dff88-3274-5d5b-876a-6cbf9d214920', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=2560&h=1707&q=80', 'Góc sofa xanh cạnh cửa sổ', null, 2560, 1707, 6, 'gallery'),
  ('76d2d77b-5ccd-5c2a-b8b1-a142007ccef5', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1565183997392-2f6f122e5912?auto=format&fit=crop&w=2560&h=1707&q=80', 'Phòng khách – bếp liền mạch', null, 2560, 1707, 7, 'gallery'),
  ('d3e6e67d-adfe-593f-8e98-10d8a119e39f', '9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?auto=format&fit=crop&w=2560&h=1707&q=80', 'Sân sau và hồ bơi', null, 2560, 1707, 8, 'gallery')
on conflict (id) do nothing;
update public.projects set cover_image_id = '9abc222b-f046-58f7-bff5-be49ddf0677d' where id = '9056bebf-47e2-5c66-ab9e-c6f3d212af2a';
insert into public.project_categories (project_id, category_id) values
  ('9056bebf-47e2-5c66-ab9e-c6f3d212af2a', '90f80f08-864f-5e61-88df-63cc9a72d3b0'),
  ('9056bebf-47e2-5c66-ab9e-c6f3d212af2a', 'd342ea31-9b52-5c94-8160-f4c45fd6184e'),
  ('9056bebf-47e2-5c66-ab9e-c6f3d212af2a', '1919f00c-13fc-5aca-ab09-014194899399'),
  ('9056bebf-47e2-5c66-ab9e-c6f3d212af2a', '341fba2d-0e69-582a-80c8-5e1b35c62734')
on conflict do nothing;

-- Hotspot mẫu trên ảnh bìa căn hộ Japandi
insert into public.image_hotspots (id, image_id, x_percent, y_percent, label, description) values
  ('54eb9092-5bf8-5936-86bd-7fc5a7f8c8bb', '7e28c75b-9aa5-55bb-a011-b19d693665d8', 32, 62, 'Ghế bành bouclé', 'Khung gỗ sồi, bọc vải bouclé màu kem.'),
  ('80565509-7382-5e7f-be20-2743b3136d7f', '7e28c75b-9aa5-55bb-a011-b19d693665d8', 70, 72, 'Bàn trà gỗ tròn', 'Gỗ sồi tự nhiên, hoàn thiện dầu lau.')
on conflict (id) do nothing;

-- Bình luận mẫu đã duyệt
insert into public.comments (id, project_id, author_name, author_email, content, rating, status, created_at) values
  ('55c0a7dc-6002-5bb1-9634-d1b285138396', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', 'Thu Hà', null, 'Màu gỗ và ánh sáng rất dễ chịu, mình thích hệ tủ âm tường.', 5, 'approved', now() - interval '6 days')
on conflict (id) do nothing;
insert into public.comments (id, project_id, parent_id, author_name, content, status, is_admin_reply, created_at) values
  ('eb7fd51c-c962-5645-ac9c-dd4ace6e6d0c', '1d13ffba-8778-5050-ab96-f7a69eb7a8b4', '55c0a7dc-6002-5bb1-9634-d1b285138396', 'MINHAT Design', 'Cảm ơn chị Hà! Tủ được sơn cùng màu tường để hoà vào không gian ạ.', 'approved', true, now() - interval '5 days')
on conflict (id) do nothing;

-- Cài đặt trang
insert into public.site_settings (key, value_json, is_public) values
  ('company', '{"name": "MINHAT Design", "tagline": "Thiết Kế & Thi Công", "owner": "Minh Nhật", "address": "[ĐỊA CHỈ]", "email": "[EMAIL]", "working_hours": "Thứ 2 – Thứ 7: 8:00 – 17:30", "map_embed_url": null}'::jsonb, true),
  ('contact', '{"hotline": "093 266 27 06", "hotline_tel": "0932662706", "zalo_url": "https://zalo.me/0932662706", "facebook_url": "https://www.facebook.com/MINHATdesign", "messenger_url": "https://m.me/MINHATdesign"}'::jsonb, true),
  ('home_hero', '{"title": "Không gian sống mang dấu ấn riêng", "subtitle": "Thiết kế nội thất, kiến trúc và thi công trọn gói", "project_slug": "can-ho-japandi-thu-duc", "video_url": null}'::jsonb, true),
  ('stats', '{"_note": "Số liệu mẫu, chủ doanh nghiệp cập nhật trong /admin/cai-dat", "years_experience": 10, "projects_completed": 150, "area_designed_m2": 30000, "satisfaction_percent": 98}'::jsonb, true),
  ('process_steps', '[{"title": "Tiếp nhận", "description": "Lắng nghe nhu cầu, ngân sách và phong cách gia chủ mong muốn."}, {"title": "Khảo sát", "description": "Đo đạc hiện trạng, đánh giá kết cấu, hướng nắng, hướng gió."}, {"title": "Concept", "description": "Đề xuất ý tưởng, bảng vật liệu và màu sắc chủ đạo."}, {"title": "Phối cảnh 3D", "description": "Dựng phối cảnh chân thực từng không gian để gia chủ duyệt."}, {"title": "Hồ sơ kỹ thuật", "description": "Bản vẽ thi công chi tiết, dự toán khối lượng và vật tư."}, {"title": "Thi công", "description": "Thi công trọn gói, giám sát chất lượng và bàn giao, bảo hành."}]'::jsonb, true),
  ('testimonials', '[{"_note": "Nội dung mẫu", "name": "Chị Thu Hà", "project": "Căn hộ Japandi – Thủ Đức", "content": "Đội ngũ lắng nghe rất kỹ, bản 3D giống thực tế đến bất ngờ.", "rating": 5}, {"_note": "Nội dung mẫu", "name": "Anh Quốc Bảo", "project": "Nhà phố – Gò Vấp", "content": "Thi công đúng tiến độ, nhà sáng và thoáng hơn hẳn nhà cũ.", "rating": 5}]'::jsonb, true),
  ('partners', '[]'::jsonb, true),
  ('estimate_prices', '{"_note": "Đơn giá mẫu (VNĐ/m²), chủ doanh nghiệp cập nhật", "unit": "VND/m2", "levels": {"basic": {"label": "Cơ bản", "price_per_m2": 4500000}, "standard": {"label": "Khá", "price_per_m2": 6500000}, "premium": {"label": "Cao cấp", "price_per_m2": 9500000}}}'::jsonb, true),
  ('watermark', '{"enabled": false}'::jsonb, true),
  ('notifications', '{"emails": [], "telegram_chat_ids": []}'::jsonb, false)
on conflict (key) do nothing;

-- Ngân sách dạng số (triệu đồng) để lọc theo khoảng (cột thêm ở migration 0900)
update public.projects set budget_million = case slug
  when 'can-ho-japandi-thu-duc' then 500
  when 'nha-pho-hien-dai-go-vap' then 1800
  when 'biet-thu-indochine-da-lat' then 3000
  when 'can-ho-bac-au-ha-dong' then 350
  when 'biet-thu-tan-co-dien-thao-dien' then 5000
  when 'nha-pho-wabi-sabi-hoi-an' then 1300
end
where budget_million is null;

commit;
