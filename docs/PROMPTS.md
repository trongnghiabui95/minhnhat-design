# MINHAT Design – Bộ prompt xây dựng website (giao cho Dev)

Website trình bày thiết kế nội thất & kiến trúc của **MINHAT Design – Thiết Kế & Thi Công** (chủ sở hữu: Minh Nhật).

- **Trang khách:** xem dự án thiết kế, lọc theo phong cách, xem ảnh lớn, bình luận, đăng ký tư vấn.
- **Trang quản trị (/admin):** đăng nhập, thêm/sửa dự án, quản lý ảnh, mô tả, bình luận, khách đăng ký, đồng bộ Google Drive.

## Cách dùng

1. Dán **Prompt 0** vào đầu mỗi phiên làm việc với AI coding (Claude Code, Cursor…), hoặc đọc kỹ trước khi code.
2. Làm lần lượt **Prompt 1 → 16**. Mỗi prompt là một đầu việc, có tiêu chí nghiệm thu riêng.
3. Xong mỗi prompt: chạy thử, đối chiếu checklist cuối file, rồi mới sang prompt tiếp.
4. Chỗ trong ngoặc vuông `[...]` là thông tin còn chờ chủ doanh nghiệp cung cấp.
5. Logo vector và mẫu giao diện trang chủ: xem file thiết kế mẫu chủ doanh nghiệp gửi kèm.

---

## Prompt 0 – Bối cảnh chung (dán đầu mọi phiên)

```text
Bạn là senior full-stack developer. Chúng ta xây website portfolio cho công ty thiết kế nội thất và kiến trúc nhà "MINHAT Design" (chủ sở hữu: Minh Nhật) tại Việt Nam.

THƯƠNG HIỆU
- Tên hiển thị: MINHAT Design. Khẩu hiệu: "Thiết Kế & Thi Công".
- Logo: chữ lồng M + N dạng hình học, màu bạc trên nền than nâu, bên dưới là chữ "MINHAT DESIGN" giãn rộng. Dùng bản logo vector đã vẽ lại trong file thiết kế mẫu chủ doanh nghiệp gửi kèm. File logo: /public/brand/logo.svg (bản sáng và bản tối), favicon và apple-touch-icon cắt từ chữ lồng MN.
- Header: logo chữ lồng + chữ "MINHAT DESIGN" giãn chữ rộng; dòng phụ "Thiết Kế & Thi Công" dùng ở hero và footer.
- Liên hệ (seed sẵn vào site_settings): Hotline / Zalo 093 266 27 06; Facebook https://www.facebook.com/MINHATdesign. Nút Gọi dùng tel:0932662706, nút Zalo dùng https://zalo.me/0932662706, nút Messenger dùng https://m.me/MINHATdesign. Địa chỉ: [ĐỊA CHỈ]. Email: [EMAIL].

MỤC TIÊU
- Trang khách (public): trưng bày dự án thiết kế đẹp như tạp chí (cảm hứng Houzz, Architectural Digest, Dezeen, Pinterest), lọc nhanh, xem ảnh lớn, bình luận, liên hệ tư vấn.
- Trang quản trị (/admin): đăng nhập, CRUD dự án, quản lý ảnh, danh mục, bình luận, khách liên hệ, nội dung trang.

STACK BẮT BUỘC
- Next.js 15 (App Router, Server Components, Server Actions), TypeScript strict
- Tailwind CSS + shadcn/ui; icon lucide-react; animation framer-motion (nhẹ)
- Supabase gói Free (chọn vùng Singapore ap-southeast-1): Postgres, Auth (email + mật khẩu), Storage (bucket "project-images"), Row Level Security
- Form: react-hook-form + zod; Rich text: Tiptap; Bảng admin: TanStack Table
- Ảnh: khi tải lên, tạo sẵn 3 cỡ WebP (480px, 1280px, 2560px) ngay trên trình duyệt rồi lưu vào Supabase Storage; hiển thị bằng next/image với unoptimized=true + srcset tự viết (KHÔNG dùng dịch vụ tối ưu ảnh tính phí của nền tảng host); blur placeholder
- Deploy: Netlify gói Free (cho phép dùng thương mại). KHÔNG dùng Vercel Hobby: gói miễn phí của Vercel cấm dùng cho website kinh doanh. Biến môi trường trong .env.local, có .env.example

CHỈ DÙNG DỊCH VỤ MIỄN PHÍ (bắt buộc)
- Không thêm bất kỳ dịch vụ hay thư viện nào phải trả phí hoặc bắt nhập thẻ thanh toán. Cần thứ gì ngoài danh sách dưới đây thì hỏi chủ doanh nghiệp trước.
- Được dùng: Netlify Free, Supabase Free, GitHub (repo, Actions, Codespaces trong hạn mức miễn phí), Google Drive/Sheets/Gmail API (tài khoản Google của chủ), Telegram Bot API, Cloudflare Turnstile, Google Analytics 4, Google Search Console, Sentry gói Developer, mọi thư viện npm mã nguồn mở.
- Supabase Free tự tạm dừng dự án sau 1 tuần không có hoạt động: thêm GitHub Actions chạy mỗi ngày gọi một truy vấn nhẹ vào DB để giữ dự án luôn hoạt động.
- Supabase Free không có sao lưu tự động: sao lưu qua Google Drive (Prompt 16).
- Giữ dung lượng thấp: ảnh trên Supabase chỉ là bản WebP đã nén (ảnh gốc nằm ở Google Drive); theo dõi dung lượng Storage (giới hạn 1 GB) và băng thông (5 GB/tháng) trên trang admin.
- Tên miền: tạm dùng tên miền miễn phí của Netlify (*.netlify.app) cho đến khi chủ mua tên miền riêng.

MÔ HÌNH DỮ LIỆU (Postgres)
- profiles(id = auth.users.id, full_name, role: 'admin' | 'editor', avatar_url)
- categories(id, name, slug, type: 'style' | 'space' | 'building', sort_order)
- projects(id, title, slug unique, summary, content_json (Tiptap), cover_image_id,
  location, area_m2, budget_range, year, building_type, client_brief, solution,
  materials text[], color_palette text[] (mã hex), video_url, tour360_url,
  status: 'draft' | 'published' | 'archived', is_featured bool, published_at,
  view_count, like_count, seo_title, seo_description, created_by, created_at, updated_at)
- project_categories(project_id, category_id)
- project_images(id, project_id, storage_path, alt, caption, width, height,
  blurhash, sort_order, kind: 'gallery' | 'before' | 'after' | 'floorplan')
- image_hotspots(id, image_id, x_percent, y_percent, label, description, product_url)
- comments(id, project_id, parent_id, author_name, author_email, content, rating 1-5,
  status: 'pending' | 'approved' | 'spam', is_admin_reply bool, created_at)
- leads(id, full_name, phone, email, message, project_id null, ideabook_json,
  budget_range, area_m2, source, status: 'new' | 'contacted' | 'quoted' | 'won' | 'lost',
  note, consent bool, notified_email bool, notified_telegram bool, created_at)
- site_settings(key, value_json)  // hotline, zalo, facebook, địa chỉ, banner trang chủ, số liệu, đơn giá ước tính
- activity_logs(id, user_id, action, entity, entity_id, created_at)
- sync_jobs(id, type, payload, status, attempts, last_error, created_at)  // đồng bộ Google Drive

QUY TẮC
- Giao diện tiếng Việt, code và tên biến tiếng Anh. Chuẩn bị sẵn cấu trúc i18n (next-intl) để sau thêm tiếng Anh.
- Mobile-first. Mọi trang phải đẹp ở 375px, 768px, 1440px.
- Thiết kế (lấy từ logo): màu chính than nâu #3D342E (header, footer, nút chính), màu bạc #B8B2AC / #C8C7C3 (logo, đường kẻ, chữ trên nền tối), nền sáng ấm #F6F4F0, chữ #1F1D1B, màu nhấn gỗ óc chó #8A6A4C dùng rất ít.
- Font: tiêu đề Montserrat nét mảnh (300–500), chữ in hoa giãn rộng giống logo (letter-spacing 0.2–0.3em); nội dung Be Vietnam Pro. Đường kẻ mảnh 1px, bo góc nhỏ (0–4px). Nhiều khoảng trắng, ảnh là trung tâm.
- RLS: khách chỉ đọc dự án 'published' và bình luận 'approved'; khách được INSERT comments (status mặc định 'pending') và leads; mọi thao tác khác chỉ admin/editor.
- Không để service role key ở client. Kiểm tra quyền ở cả server action lẫn RLS.
- Supabase là nơi lưu chính, web chỉ đọc từ đây. Google Drive của chủ (Prompt 16) là bản sao một chiều: Google Sheet cho dữ liệu, thư mục images cho ảnh gốc, file Excel sao lưu mỗi đêm.
- Viết migration SQL trong supabase/migrations, kèm file seed với 6 dự án mẫu.
- Mỗi lần xong việc: liệt kê file đã tạo/sửa, cách chạy thử, và việc còn dở.

Hãy xác nhận đã hiểu, rồi chờ prompt tiếp theo.
```

---

## PHẦN A – TRANG KHÁCH XEM

### Prompt 1 – Khởi tạo dự án và cơ sở dữ liệu

```text
Khởi tạo dự án Next.js theo Prompt 0.
1. Cài Tailwind, shadcn/ui, các thư viện đã liệt kê. Cấu hình font Montserrat (tiêu đề) + Be Vietnam Pro (nội dung) qua next/font, có subset tiếng Việt.
2. Tạo design tokens (màu, bo góc, khoảng cách, cỡ chữ) trong tailwind.config và globals.css.
3. Viết migration SQL cho toàn bộ bảng ở Prompt 0, kèm index (slug, status, published_at), trigger cập nhật updated_at, và policy RLS đầy đủ.
4. Tạo Supabase client cho server và browser, middleware làm mới session.
5. Seed: 12 danh mục (6 phong cách: Hiện đại, Japandi, Indochine, Bắc Âu, Tân cổ điển, Wabi-sabi; 6 không gian), 6 dự án mẫu mỗi dự án 6–10 ảnh (ảnh placeholder có bản quyền mở), 1 tài khoản admin đọc từ biến môi trường, site_settings với thông tin liên hệ ở Prompt 0.
6. Layout chung: header nền than nâu (logo, menu: Dự án, Phong cách, Dịch vụ, Về chúng tôi, Liên hệ; nút "Nhận tư vấn"), footer (logo, địa chỉ, hotline, Facebook, Zalo — đọc từ site_settings), menu trượt trên mobile.
Nghiệm thu: npm run dev chạy được, migration chạy sạch trên Supabase mới, header/footer đẹp trên 3 kích thước màn hình.
```

### Prompt 2 – Trang chủ

```text
Xây trang chủ (/) gồm các khối, nội dung lấy từ DB và site_settings (bám theo mẫu giao diện trang chủ đã gửi):
1. Hero toàn màn hình: ảnh hoặc video nền của dự án nổi bật, tiêu đề lớn Montserrat nét mảnh, 2 nút "Xem dự án" và "Tư vấn miễn phí".
2. Thanh chọn nhanh theo phong cách: thẻ tròn có ảnh + tên, bấm vào dẫn sang /du-an?style=...
3. Dự án nổi bật (is_featured): lưới kiểu tạp chí, hover phóng nhẹ ảnh, hiện tên, diện tích, địa điểm, tag phong cách.
4. Số liệu uy tín: số năm kinh nghiệm, số công trình, số m² đã thiết kế, tỉ lệ hài lòng (đếm tăng khi cuộn tới; số liệu sửa được trong admin).
5. Quy trình làm việc 6 bước: Tiếp nhận → Khảo sát → Concept → Phối cảnh 3D → Hồ sơ kỹ thuật → Thi công.
6. Một dự án có thanh trượt Trước/Sau.
7. Cảm nhận khách hàng (carousel), logo đối tác.
8. Khối CTA cuối trang với form ngắn (họ tên, số điện thoại, nhu cầu) + ô đồng ý liên hệ.
Dùng ISR (revalidate 1 giờ) và revalidateTag khi admin sửa. Hiệu ứng xuất hiện khi cuộn nhẹ nhàng, tôn trọng prefers-reduced-motion.
Nghiệm thu: Lighthouse mobile Performance ≥ 85, LCP < 2,5 giây.
```

### Prompt 3 – Trang danh sách dự án và bộ lọc

```text
Xây trang /du-an:
1. Bộ lọc: phong cách (chọn nhiều), không gian, loại công trình, khoảng diện tích (thanh trượt), khoảng ngân sách, năm. Desktop: thanh ngang dính trên đầu; mobile: nút "Lọc" mở ngăn kéo từ dưới lên.
2. Trạng thái lọc nằm trên URL (?style=japandi&space=phong-khach) để chia sẻ và SEO được. Hiện các "chip" đang lọc, bấm x để bỏ, nút "Xoá tất cả".
3. Ô tìm kiếm theo tên, địa điểm, vật liệu (Postgres full-text, bỏ dấu tiếng Việt bằng unaccent).
4. Sắp xếp: Mới nhất, Xem nhiều, Thích nhiều.
5. Hai chế độ hiển thị: lưới đều (thẻ dự án) và masonry kiểu Pinterest (từng ảnh). Cuộn vô hạn, 12 mục mỗi lần, có skeleton khi tải.
6. Thẻ dự án: ảnh bìa, tên, địa điểm, m², tag phong cách, nút tim (lưu), số lượt xem.
7. Trang danh mục riêng /phong-cach/[slug] có đoạn giới thiệu phong cách (tốt cho SEO).
8. Trạng thái trống: gợi ý bỏ bớt bộ lọc và nút liên hệ.
```

### Prompt 4 – Trang chi tiết dự án

```text
Xây trang /du-an/[slug] theo dạng bài tạp chí:
1. Ảnh bìa toàn chiều rộng, tiêu đề, tag phong cách.
2. Hộp thông tin: địa điểm, diện tích, năm, loại công trình, ngân sách tham khảo, kiến trúc sư phụ trách.
3. Câu chuyện: Mong muốn của chủ nhà → Giải pháp → nội dung rich text (render Tiptap JSON), xen kẽ ảnh.
4. Thư viện ảnh: lưới, bấm mở lightbox toàn màn hình, phóng to, vuốt, phím mũi tên, hiện chú thích.
5. Hotspot trên ảnh: chấm tròn tại x_percent/y_percent, bấm hiện popover tên, mô tả, link sản phẩm.
6. Thanh trượt Trước/Sau nếu có ảnh kind 'before'/'after'. Mặt bằng (floorplan) xem riêng.
7. Bảng vật liệu và màu: ô màu theo mã hex, danh sách vật liệu.
8. Video hoặc tour 360° nhúng (YouTube/Kuula/Matterport) nếu có, tải lazy.
9. Thanh hành động dính: Thích, Lưu, Chia sẻ (Facebook, Zalo, sao chép link), nút "Tôi muốn thiết kế tương tự" mở form có sẵn project_id.
10. Bình luận (Prompt 5) và "Dự án tương tự" (cùng phong cách/không gian, 4 mục).
11. Tăng view_count bằng RPC, chống đếm trùng bằng cookie 24 giờ.
12. generateMetadata: tiêu đề, mô tả, ảnh Open Graph; JSON-LD loại CreativeWork.
```

### Prompt 5 – Bình luận, lượt thích và bộ sưu tập ý tưởng

```text
1. Bình luận: form tên, email (không hiển thị công khai), nội dung, chấm 1–5 sao tuỳ chọn. Lưu status 'pending', báo "Bình luận sẽ hiển thị sau khi được duyệt". Hiển thị bình luận 'approved' dạng cây 2 cấp, trả lời của admin có huy hiệu "Kiến trúc sư".
2. Chống spam: Cloudflare Turnstile, giới hạn 3 bình luận / 10 phút / IP, honeypot field, lọc từ khoá cấm.
3. Lượt thích: không cần đăng nhập, ghi nhớ bằng localStorage (bọc try/catch), cập nhật like_count qua RPC.
4. Bộ sưu tập ý tưởng (Ideabook): nút Lưu trên dự án và từng ảnh, lưu localStorage. Trang /y-tuong-cua-toi hiển thị các mục đã lưu, nút "Gửi bộ sưu tập này cho kiến trúc sư" tạo lead kèm ideabook_json.
```

### Prompt 6 – Liên hệ, thông báo, ước tính chi phí và các trang phụ

```text
1. Trang /lien-he: form (họ tên, điện thoại VN hợp lệ, email, loại công trình, m², ngân sách, thời gian mong muốn, lời nhắn) + ô bắt buộc "Tôi đồng ý để MINHAT Design liên hệ tư vấn" (lưu consent), bản đồ nhúng, giờ làm việc, hotline 093 266 27 06.
2. Khi khách gửi form (ở bất kỳ trang nào): LƯU lead vào DB TRƯỚC, sau đó mới gửi thông báo:
   - Email báo admin: gửi qua Gmail API bằng chính tài khoản Google của chủ (dùng chung kết nối OAuth ở Prompt 16, thêm quyền gmail.send). Miễn phí, không dùng dịch vụ gửi mail trả phí.
   - Tin nhắn Telegram tới điện thoại của chủ và nhân viên qua Telegram Bot API (miễn phí): tạo bot bằng @BotFather, lưu bot token ở biến môi trường, danh sách chat ID nhận tin lưu trong site_settings. Tin gồm tên, số điện thoại, nhu cầu, dự án quan tâm và nút mở trang chi tiết khách trong admin.
   - KHÔNG dùng Zalo ZNS (tính phí theo tin). Trong admin vẫn có nút mở Zalo của khách (link https://zalo.me/<số khách>) để liên hệ thủ công.
   Gửi thông báo không được làm chậm hay làm hỏng việc lưu lead; lỗi gửi thì ghi log và thử lại; cập nhật notified_email / notified_telegram.
3. Trang /uoc-tinh-chi-phi: wizard 4 bước (loại nhà → diện tích → phong cách → mức hoàn thiện Cơ bản/Khá/Cao cấp) ra khoảng giá = m² × đơn giá trong site_settings. Ghi rõ "giá tham khảo". Cuối wizard mời để lại số điện thoại nhận báo giá chi tiết.
4. Nút nổi góc phải: Zalo, Gọi, Messenger (đọc từ site_settings), thu gọn trên mobile.
5. Trang /ve-chung-toi (câu chuyện, đội ngũ kiến trúc sư, giải thưởng), /dich-vu (thiết kế nội thất, thiết kế kiến trúc, thi công trọn gói, bảng giá tham khảo), /chinh-sach-bao-mat (cách thu thập và dùng thông tin khách), trang 404 đẹp.
```

---

## PHẦN B – TRANG QUẢN TRỊ ADMIN

Admin nằm dưới /admin. Editor được viết và sửa dự án; chỉ admin được xoá, quản lý người dùng và cài đặt.

### Prompt 7 – Đăng nhập và phân quyền

```text
1. Trang /admin/login: email + mật khẩu (Supabase Auth), "Quên mật khẩu" gửi link đặt lại. Không có trang đăng ký công khai; admin mời người mới qua email.
2. Middleware chặn mọi route /admin/* nếu chưa đăng nhập hoặc profiles.role không phải admin/editor.
3. Helper requireRole('admin' | 'editor') dùng trong mọi server action.
4. Giới hạn 5 lần đăng nhập sai / 15 phút. Tuỳ chọn bật xác thực 2 lớp (TOTP) cho admin.
5. Layout admin: sidebar (Tổng quan, Dự án, Danh mục, Thư viện ảnh, Bình luận, Khách liên hệ, Đồng bộ Drive, Trang & Cài đặt, Người dùng), topbar có avatar, đăng xuất, nút "Xem trang web". Thu gọn được trên mobile.
```

### Prompt 8 – Trang tổng quan (dashboard)

```text
Xây /admin:
1. Thẻ số liệu: tổng dự án (đã đăng / nháp), lượt xem 30 ngày, khách đăng ký mới tuần này, bình luận chờ duyệt.
2. Biểu đồ đường lượt xem và khách đăng ký theo ngày (30 ngày, dùng Recharts).
3. Top 5 dự án xem nhiều, top 5 được lưu nhiều.
4. Danh sách 5 khách đăng ký mới nhất và 5 bình luận chờ duyệt, có nút xử lý nhanh.
5. Nhật ký hoạt động gần đây từ activity_logs.
```

### Prompt 9 – Quản lý dự án (thêm, sửa, xoá)

```text
1. /admin/du-an: bảng TanStack Table có ảnh nhỏ, tên, phong cách, trạng thái, nổi bật, lượt xem, ngày sửa. Tìm kiếm, lọc theo trạng thái/danh mục, phân trang, chọn nhiều để đăng/ẩn/lưu trữ hàng loạt.
2. Form tạo/sửa (/admin/du-an/moi, /admin/du-an/[id]) chia tab:
   - Thông tin: tên (tự sinh slug tiếng Việt không dấu, sửa được), tóm tắt, địa điểm, m², năm, ngân sách, loại công trình, danh mục (chọn nhiều).
   - Nội dung: mong muốn chủ nhà, giải pháp, bài viết Tiptap (tiêu đề, đậm, danh sách, trích dẫn, chèn ảnh từ thư viện, nhúng video).
   - Hình ảnh: (Prompt 10).
   - Vật liệu & màu: nhập tag vật liệu, chọn màu bằng color picker.
   - Media: link video, link tour 360°.
   - SEO: tiêu đề SEO, mô tả (đếm ký tự, gợi ý 50–60 và 150–160), xem trước kết quả Google.
3. Trạng thái Nháp / Đã đăng / Lưu trữ, hẹn giờ đăng (published_at trong tương lai), công tắc Nổi bật.
4. Tự lưu nháp mỗi 30 giây, cảnh báo khi rời trang chưa lưu, nút "Xem trước" mở trang khách ở chế độ preview (Draft Mode).
5. Nhân bản dự án. Xoá mềm (archived) trước, xoá hẳn chỉ admin, có hộp xác nhận gõ tên dự án.
6. Mọi thao tác ghi activity_logs, gọi revalidateTag cho trang khách và tạo sync_jobs đồng bộ Drive (Prompt 16).
```

### Prompt 10 – Quản lý hình ảnh

```text
1. Tải ảnh: kéo thả nhiều ảnh, thanh tiến trình từng ảnh. Chấp nhận JPG/PNG/WebP/HEIC, tối đa 15 MB.
2. Nén phía client (browser-image-compression) thành 3 bản WebP (cạnh dài 480px, 1280px, 2560px) rồi tải lên Supabase Storage; lưu width, height, sinh blurhash. Hiện dung lượng Storage đã dùng / 1 GB ở đầu trang. Ảnh GỐC chưa nén được đưa vào hàng đợi chép sang Google Drive (Prompt 16).
3. Trong tab Hình ảnh của dự án: kéo thả để sắp thứ tự (dnd-kit), chọn ảnh bìa, sửa alt/chú thích, đánh dấu loại (thư viện, trước, sau, mặt bằng), xoá.
4. Trình gắn hotspot: bấm lên ảnh để đặt chấm, nhập nhãn, mô tả, link; kéo để di chuyển.
5. Trang /admin/thu-vien-anh: xem mọi ảnh, lọc theo dự án, tìm ảnh chưa có alt, xoá ảnh không dùng (có xác nhận).
6. Tuỳ chọn: đóng dấu logo MINHAT mờ lên ảnh khi hiển thị (bật/tắt trong cài đặt).
```

### Prompt 11 – Bình luận và khách đăng ký tư vấn

```text
1. /admin/binh-luan: tab Chờ duyệt / Đã duyệt / Spam; duyệt, đánh dấu spam, xoá, trả lời với tư cách kiến trúc sư (is_admin_reply). Thao tác hàng loạt. Hiện dự án liên quan.
2. /admin/khach-hang: danh sách khách đăng ký, mới nhất trên cùng, khách chưa xử lý tô đậm. Cột: thời gian, họ tên, số điện thoại, nhu cầu, m², ngân sách, dự án quan tâm, trạng thái, "Đã thông báo" (email/Telegram gửi thành công chưa). Tìm theo tên/số điện thoại, lọc theo ngày/trạng thái/dự án.
3. Chế độ Kanban theo trạng thái (Mới → Đã liên hệ → Đã báo giá → Chốt / Mất), kéo thả đổi trạng thái.
4. Chi tiết khách: thông tin, dự án quan tâm, bộ sưu tập ý tưởng họ gửi, ghi chú nội bộ, nút gọi / mở Zalo của khách.
5. Xuất CSV/Excel danh sách theo khoảng ngày.
6. Huy hiệu số lượng khách mới trên sidebar.
```

### Prompt 12 – Danh mục, nội dung trang, người dùng

```text
1. /admin/danh-muc: CRUD danh mục theo 3 loại (phong cách, không gian, công trình), ảnh đại diện, đoạn giới thiệu, kéo thả sắp xếp.
2. /admin/cai-dat: sửa site_settings bằng form: thông tin công ty, hotline, Zalo, Facebook, địa chỉ, email, Telegram chat ID nhận thông báo (nút "Gửi tin thử"), email nhận thông báo, banner trang chủ, số liệu uy tín, cảm nhận khách hàng, đơn giá ước tính/m² theo mức hoàn thiện, bật/tắt đóng dấu ảnh.
3. /admin/nguoi-dung (chỉ admin): mời qua email, đổi vai trò, khoá tài khoản.
4. Mọi form dùng zod, toast thông báo thành công/lỗi bằng tiếng Việt.
```

---

## PHẦN C – SEO, HIỆU NĂNG, BẢO MẬT, TRIỂN KHAI, GOOGLE DRIVE

### Prompt 13 – SEO và đo lường

```text
1. sitemap.xml động (dự án, danh mục, blog), robots.txt chặn /admin.
2. Metadata mọi trang; ảnh Open Graph tự sinh (next/og) có ảnh bìa + tên dự án + logo.
3. JSON-LD: Organization/LocalBusiness (trang chủ), CreativeWork (dự án), BreadcrumbList, Article (blog).
4. URL tiếng Việt không dấu, canonical, breadcrumb hiển thị.
5. Google Analytics 4 + Google Search Console; sự kiện: submit_lead, click_zalo, click_call, save_idea, use_estimator.
6. Module blog đơn giản (bảng posts tương tự projects, dùng chung editor) để viết bài cảm hứng.
```

### Prompt 14 – Hiệu năng, truy cập và bảo mật

```text
1. Hiệu năng: next/image với sizes chuẩn, priority cho ảnh LCP, lazy cho phần còn lại, font self-host, code split lightbox/editor/360. Mục tiêu Lighthouse mobile ≥ 90 cho trang chủ và chi tiết dự án.
2. Truy cập (a11y): alt bắt buộc, điều hướng bàn phím cho lightbox/bộ lọc, tương phản màu đạt WCAG AA.
3. Bảo mật: rà lại toàn bộ policy RLS bằng test; kiểm tra role trong mọi server action; header bảo mật (CSP, X-Frame-Options, Referrer-Policy); lọc HTML khi render nội dung người dùng; giới hạn tần suất form công khai; giới hạn loại và kích thước file trong Storage policy.
4. Kiểm thử: Playwright cho 5 luồng chính (xem và lọc dự án, gửi bình luận, gửi liên hệ, admin đăng nhập và tạo dự án có ảnh, admin duyệt bình luận).
```

### Prompt 15 – Triển khai và bàn giao

```text
1. Deploy lên Netlify gói Free (nối repo GitHub, mỗi Pull Request có link xem thử), nối Supabase Free (vùng Singapore), cấu hình biến môi trường. Tạm dùng tên miền *.netlify.app; khi chủ mua tên miền [DOMAIN] thì gắn vào + HTTPS miễn phí.
2. GitHub Actions: (a) giữ Supabase hoạt động mỗi ngày; (b) mỗi đêm xuất bản sao cơ sở dữ liệu (pg_dump) đẩy vào thư mục Sao-luu trên Google Drive.
3. Theo dõi hạn mức miễn phí: trang admin hiện dung lượng Storage, băng thông Supabase và mức dùng Netlify; cảnh báo qua Telegram khi vượt 80%.
4. Giám sát lỗi bằng Sentry (gói Developer miễn phí).
5. Viết README: cách chạy local, cấu trúc thư mục, biến môi trường, cách thêm admin, cách tạo bot Telegram và kết nối Google (Drive, Sheets, Gmail).
6. Viết Hướng dẫn sử dụng cho admin (tiếng Việt, có ảnh chụp màn hình): đăng dự án mới, sắp xếp ảnh, gắn hotspot, duyệt bình luận, xử lý khách đăng ký, xem dữ liệu trên Google Drive.
```

### Prompt 16 – Đồng bộ dữ liệu sang Google Drive

```text
Thêm tính năng đồng bộ MỘT CHIỀU từ website sang Google Drive của chủ doanh nghiệp. Website vẫn đọc dữ liệu từ Supabase; Drive là kho lưu trữ, sao lưu và để chủ xem dữ liệu bằng Excel.

CẤU TRÚC THƯ MỤC (tạo tự động nếu chưa có, trong thư mục gốc có ID ở biến môi trường GOOGLE_DRIVE_ROOT_FOLDER_ID):
MINHAT Design - Du lieu website/
├── MINHAT-du-lieu (Google Sheet, mở/tải về dạng Excel được)
│   ├── tab "Du an": id, ten, slug, phong cach, khong gian, loai cong trinh, dia diem, dien tich m2, nam, ngan sach, tom tat, vat lieu, mau sac, trang thai, noi bat, luot xem, luot thich, link trang web, link thu muc anh, ngay tao, ngay sua
│   ├── tab "Hinh anh": id, du an, ten file, loai (gallery/truoc/sau/mat bang), chu thich, thu tu, link file tren Drive
│   ├── tab "Khach lien he": thoi gian, ho ten, so dien thoai, email, nhu cau, dien tich, ngan sach, du an quan tam, trang thai, ghi chu
│   ├── tab "Binh luan": thoi gian, du an, ten, noi dung, so sao, trang thai
│   ├── tab "Danh muc": loai (phong cach/khong gian/cong trinh), ten, slug, thu tu, mo ta
│   ├── tab "Cai dat": ten muc, gia tri (hotline, Zalo, Facebook, dia chi, email, so lieu uy tin, don gia uoc tinh...)
│   └── tab "Nguoi dung": ho ten, email, vai tro, trang thai, ngay tao — TUYỆT ĐỐI KHÔNG ghi mật khẩu hay token
├── images/
│   └── <slug-du-an>/   (ảnh GỐC chưa nén, đặt tên 01-phong-khach.jpg, 02-bep.jpg... theo thứ tự)
└── Sao-luu/
    └── MINHAT-YYYY-MM-DD.xlsx  (bản Excel đầy đủ, xuất mỗi đêm lúc 02:00 giờ Việt Nam, giữ 30 bản gần nhất)

KẾT NỐI GOOGLE
- Dùng Google Drive API v3 + Google Sheets API (thư viện googleapis).
- Nếu chủ dùng Gmail cá nhân: đăng nhập OAuth 2.0 bằng chính tài khoản Google của chủ một lần trong trang admin (nút "Kết nối Google Drive"), lưu refresh token đã mã hoá trong DB. Không dùng service account cho Gmail cá nhân vì service account không có dung lượng lưu trữ riêng, tải file vào Drive cá nhân sẽ lỗi.
- Nếu chủ dùng Google Workspace: có thể dùng service account + Shared Drive.
- Chỉ xin quyền tối thiểu (drive.file, spreadsheets và gmail.send cho email thông báo ở Prompt 6). Khoá và token chỉ ở server, không bao giờ ra client.

KHI NÀO ĐỒNG BỘ
- Admin lưu/đăng/sửa/lưu trữ dự án → cập nhật dòng theo id trong tab "Du an" (upsert, không tạo trùng).
- Admin tải ảnh lên → song song với Supabase Storage, chép ảnh GỐC vào images/<slug-du-an>/; xoá ảnh trên web → chuyển file trên Drive vào thùng rác Drive (không xoá vĩnh viễn).
- Có khách đăng ký tư vấn hoặc bình luận mới → thêm dòng vào tab tương ứng.
- Admin thêm/sửa/xoá danh mục, đổi cài đặt, mời/đổi vai trò/khoá người dùng → cập nhật tab "Danh muc" / "Cai dat" / "Nguoi dung".
- Đổi trạng thái hay ghi chú khách, duyệt bình luận → cập nhật đúng dòng đó (không thêm dòng mới).
- Đổi slug dự án → đổi tên thư mục ảnh tương ứng.
- Chạy bất đồng bộ bằng hàng đợi (bảng sync_jobs + Netlify Scheduled Functions hoặc Supabase Edge Function + pg_cron mỗi phút, trong hạn mức miễn phí). Thao tác của admin và khách KHÔNG được chờ Google. Lỗi → thử lại tối đa 5 lần (chờ tăng dần), rồi đánh dấu thất bại.

TRANG ADMIN /admin/dong-bo
- Trạng thái kết nối Google, tài khoản đang kết nối, lần đồng bộ gần nhất, số việc đang chờ / thất bại (xem chi tiết lỗi).
- Nút: "Mở thư mục trên Drive", "Đồng bộ lại toàn bộ" (dựng lại Sheet và chép đủ ảnh còn thiếu), "Xuất Excel ngay", "Ngắt kết nối".

QUY TẮC
- Một chiều: MỌI chỉnh sửa làm trên web (trang admin); Google Sheet/Excel tự cập nhật theo. Sửa trong Sheet KHÔNG làm thay đổi website và sẽ bị ghi đè ở lần đồng bộ sau. Ghi dòng cảnh báo này ở hàng đầu mỗi tab và khoá chỉnh sửa các tab (protected range, chỉ tài khoản đồng bộ được ghi).
- Không chia sẻ công khai file hay thư mục trên Drive.
- Dữ liệu khách hàng (số điện thoại, email) chỉ nằm trong Drive của chủ, không gửi đi nơi khác.

NGHIỆM THU
- Tạo dự án 20 ảnh → trong 2 phút có dòng mới trong tab "Du an" và đủ 20 ảnh gốc trong images/<slug>/.
- Gửi form tư vấn → có dòng trong tab "Khach lien he".
- Ngắt mạng tới Google rồi bật lại → các việc chờ tự chạy xong, không mất dữ liệu.
- Sáng hôm sau có file MINHAT-YYYY-MM-DD.xlsx trong Sao-luu/ mở được bằng Excel.
```

---

## Lộ trình

1. **Giai đoạn 1 – MVP (khoảng tuần 1–5):** Prompt 0–4, bình luận + lượt thích của Prompt 5, Prompt 6 (liên hệ, thông báo email + Telegram, nút nổi), Prompt 7–12, Prompt 14–16.
2. **Giai đoạn 2 – Tăng chuyển đổi (tuần 6–8):** bộ sưu tập ý tưởng, hotspot, ước tính chi phí, tour 360°, bảng vật liệu.
3. **Giai đoạn 3 – Kéo khách từ Google (tuần 9 trở đi):** Prompt 13 đầy đủ với blog, song ngữ Việt – Anh.

## Checklist nghiệm thu

**Trang khách**
- [ ] Trang chủ, danh sách, chi tiết hiển thị đúng ở 375px, 768px, 1440px
- [ ] Lọc theo phong cách + không gian + diện tích cho kết quả đúng, link lọc chia sẻ được
- [ ] Tìm "nha pho" không dấu vẫn ra dự án "Nhà phố"
- [ ] Lightbox vuốt được trên điện thoại, điều khiển được bằng bàn phím
- [ ] Thanh trượt Trước/Sau hoạt động mượt
- [ ] Bình luận mới chỉ hiện sau khi admin duyệt
- [ ] Gửi form liên hệ → admin nhận email và tin Telegram trong vòng 1 phút; khách vẫn được lưu kể cả khi gửi thông báo lỗi
- [ ] Nút Gọi / Zalo / Facebook mở đúng 093 266 27 06 và facebook.com/MINHATdesign
- [ ] Lighthouse mobile ≥ 90 cho trang chủ và trang chi tiết
- [ ] Chia sẻ link lên Facebook/Zalo hiện đúng ảnh và tiêu đề

**Trang admin**
- [ ] Người chưa đăng nhập vào /admin bị chuyển về trang đăng nhập
- [ ] Editor không xoá được dự án, không vào được trang Người dùng
- [ ] Tạo dự án mới với 20 ảnh, sắp xếp, chọn ảnh bìa, đăng → hiện trên trang khách trong vòng 1 phút
- [ ] Nháp không hiện ra ngoài; nút Xem trước vẫn xem được
- [ ] Duyệt, trả lời, đánh dấu spam bình luận hoạt động
- [ ] Danh sách khách đăng ký hiện đủ, kéo qua các cột Kanban và xuất Excel được
- [ ] Sửa hotline trong Cài đặt → đổi trên toàn trang
- [ ] Dữ liệu và ảnh gốc xuất hiện trong thư mục Google Drive; file Excel sao lưu có mỗi sáng
- [ ] Có bản Hướng dẫn sử dụng cho admin bằng tiếng Việt
