# MINHAT Design – Website

Website trình bày thiết kế nội thất & kiến trúc của **MINHAT Design – Thiết Kế & Thi Công**: trang cho khách xem dự án, lọc theo phong cách, bình luận, lưu ý tưởng, ước tính chi phí, đăng ký tư vấn; trang quản trị `/admin` để quản lý dự án, ảnh, bình luận, khách, cài đặt, đồng bộ Google Drive.

- Website: https://minhatdesign.netlify.app (tạm, đến khi có tên miền riêng)
- Yêu cầu dự án: [docs/PROMPTS.md](docs/PROMPTS.md) · Hướng dẫn cho người quản trị: [docs/HUONG-DAN-ADMIN.md](docs/HUONG-DAN-ADMIN.md)
- **Chỉ dùng dịch vụ miễn phí**: Netlify Free, Supabase Free, GitHub, Google (Drive/Sheets/Gmail), Telegram Bot, Cloudflare Turnstile, GA4, Sentry Developer.

## Công nghệ

Next.js 15 (App Router, Server Actions, TypeScript strict) · Tailwind CSS v4 + shadcn/ui · Supabase (Postgres + Auth + Storage + RLS, vùng Singapore) · react-hook-form + zod · Tiptap · TanStack Table · dnd-kit · Recharts · Playwright · deploy Netlify.

## Chạy trên máy

Yêu cầu Node.js 22.

```bash
npm install
cp .env.example .env.local   # điền tối thiểu NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev                  # http://localhost:3000
```

| Lệnh | Việc |
| --- | --- |
| `npm run dev` / `npm run build` / `npm start` | Chạy dev / build / chạy bản build |
| `npm run lint` / `npm run typecheck` | Kiểm tra code |
| `npm run test:db` | Migration + seed + test phân quyền (RLS) trên một Postgres trống: `PGURL=postgres://… npm run test:db` |
| `npm run test:e2e` | Test giao diện 5 luồng chính: `E2E_BASE_URL=http://localhost:3000 npm run test:e2e` |
| `npm run seed:admin` | Tạo/cập nhật tài khoản admin từ `ADMIN_EMAIL`, `ADMIN_PASSWORD` (cần service role key) |

## Cấu trúc thư mục

```
src/app/(site)/          Trang khách: /, /du-an, /du-an/[slug], /phong-cach, /blog, /lien-he,
                         /uoc-tinh-chi-phi, /y-tuong-cua-toi, /ve-chung-toi, /dich-vu, /chinh-sach-bao-mat
src/app/admin/(auth)/    Đăng nhập, quên mật khẩu, đặt mật khẩu, xác thực 2 lớp
src/app/admin/(panel)/   Trang quản trị (tổng quan, dự án, ảnh, bình luận, khách, danh mục, bài viết,
                         cài đặt, người dùng, đồng bộ Drive, tài khoản)
src/app/api/             Xem trước (Draft Mode), lượt xem, xuất CSV/Excel, kết nối Google, cron
src/app/actions/         Server action công khai (form khách, bình luận, thích/lưu, tải thêm)
src/components/          brand, layout, home, project(s), forms, admin, ui (shadcn)
src/lib/                 supabase (client/server/admin), auth (requireRole), data (truy vấn),
                         validation (zod), notify (Telegram, Gmail), google (OAuth, Drive, Sheets),
                         sync (hàng đợi đồng bộ, sao lưu), security (headers, rate limit, Turnstile)
supabase/migrations/     Lược đồ, RLS, Storage, tìm kiếm, thống kê, đồng bộ Drive, blog
supabase/seed.sql        Dữ liệu mẫu (12 danh mục, 6 dự án ảnh Unsplash, cài đặt)
supabase/tests/          Test RLS chạy trên Postgres thường
tests/e2e/               Playwright
netlify/functions/       Netlify Scheduled Functions (hàng đợi mỗi giờ, sao lưu 02:00)
.github/workflows/       CI, tự chạy migration, giữ Supabase hoạt động, sao lưu DB, E2E
docs/                    Yêu cầu, hướng dẫn admin, logo
```

## Biến môi trường

Khai báo trên **Netlify → Manage → Keys and secrets** (giao diện cũ: Site configuration → Environment variables). Xem mô tả từng biến trong [.env.example](.env.example).

- Tick *Contains secret values* **chỉ** cho khoá bí mật (`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, token Google/Telegram). **Không** tick cho `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_*`: các giá trị này được nhúng vào mã trang, Netlify sẽ chặn build nếu đánh dấu bí mật.
- `SUPABASE_URL` / `SUPABASE_ANON_KEY` dùng được thay cho `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Biến chỉ có hiệu lực từ **lần build sau**: thêm/sửa biến xong phải deploy lại.
- GitHub Secrets chỉ dùng cho GitHub Actions; Netlify không đọc được, phải khai báo riêng.
- Netlify Free: 300 credits/tháng, mỗi lần deploy production khoảng 15 credits. Gom thay đổi code vào ít lần merge; sửa nội dung trong admin không cần deploy.

| Biến | Bắt buộc | Dùng cho |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Link tuyệt đối (sitemap, email, ảnh chia sẻ) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Kết nối Supabase (khoá công khai) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ (secret) | Giới hạn đăng nhập sai, mời người dùng, thông báo, đồng bộ Drive |
| `CRON_SECRET` | ✅ (secret) | Hàng đợi chạy mỗi giờ, sao lưu đêm, nhận pg_dump |
| `TELEGRAM_BOT_TOKEN` | nên có (secret) | Tin nhắn báo khách mới |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY` | nên có (secret) | Google Drive/Sheets + email Gmail |
| `NEXT_PUBLIC_ALLOW_INDEXING` | khi ra mắt | `true` để Google lập chỉ mục (mặc định chặn) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | tuỳ chọn | Chống spam form |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GSC_VERIFICATION` | tuỳ chọn | Google Analytics 4, Search Console |
| `NEXT_PUBLIC_SENTRY_DSN` | tuỳ chọn | Giám sát lỗi |
| `NETLIFY_API_TOKEN`, `NETLIFY_ACCOUNT_SLUG` | tuỳ chọn | Hiện băng thông Netlify ở trang admin |

Biến `NEXT_PUBLIC_*` được gắn lúc build: sửa xong phải **Deploys → Trigger deploy**.

## Cài đặt lần đầu

### 1. Supabase (gói Free, vùng Singapore)
1. Tạo project, region **Southeast Asia (Singapore)**.
2. **Authentication → Sign In / Providers**: tắt *Allow new users to sign up*.
3. **Authentication → URL Configuration**: Site URL = địa chỉ website; Redirect URLs thêm `https://<tên-miền>/**`.
4. Chạy migration + seed: dán lần lượt `supabase/migrations/*.sql` rồi `supabase/seed.sql` vào **SQL Editor**, hoặc để GitHub tự chạy (bước 3).
5. Email (quên mật khẩu, mời nhân viên): SMTP mặc định của Supabase chỉ gửi rất ít email/giờ. Nên cấu hình **Authentication → Emails → SMTP** bằng Gmail: host `smtp.gmail.com`, port 465, user là địa chỉ Gmail, password là *App password* của Google (cần bật xác minh 2 bước).

### 2. Tài khoản admin đầu tiên
Supabase → **Authentication → Users → Add user** (email + mật khẩu, tick *Auto Confirm*), rồi chạy trong SQL Editor:

```sql
update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}' where email = 'EMAIL';
insert into public.profiles (id, full_name, role) select id, 'Minh Nhật', 'admin' from auth.users where email = 'EMAIL'
on conflict (id) do update set role = 'admin';
```

Hoặc trên máy: điền `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY` trong `.env.local` rồi chạy `npm run seed:admin`. Nhân viên sau đó được mời trong **Admin → Người dùng**.

### 3. GitHub (Settings → Secrets and variables → Actions)
| Secret | Dùng cho |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Giữ Supabase Free hoạt động (truy vấn nhẹ mỗi ngày) |
| `SUPABASE_DB_URL` | Chuỗi kết nối **Session pooler** (Supabase → Connect): tự chạy migration khi merge, sao lưu pg_dump mỗi đêm |
| `SITE_URL`, `CRON_SECRET` | Gửi bản pg_dump lên website để đẩy vào Google Drive |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` | (tuỳ chọn) tài khoản THỬ cho workflow E2E |

Workflows: `ci.yml` (mỗi PR: typecheck, lint, build, test RLS) · `db-migrate.yml` · `supabase-keepalive.yml` · `db-backup.yml` · `e2e.yml` (chạy tay).

### 4. Netlify
Nối repo GitHub, branch `main` (mỗi PR có link xem thử). Khai báo biến môi trường như trên. Hai Netlify Scheduled Functions trong `netlify/functions/` tự chạy:
- `sync-queue`: **mỗi giờ**, dọn việc đồng bộ Drive còn sót và thử gửi lại thông báo. Việc đồng bộ chính chạy ngay sau mỗi thao tác trong admin. Không đặt mỗi phút: tốn khoảng 100 credits/tháng.
- `nightly-backup`: 02:00 giờ Việt Nam, xuất Excel sao lưu và kiểm tra hạn mức.

Nếu Netlify báo dùng nhiều lượt gọi hàm, đổi lịch `sync-queue` thành `*/5 * * * *`.

### 5. Bot Telegram (thông báo khách mới)
1. Trên Telegram, nhắn **@BotFather** → `/newbot` → đặt tên → nhận **token**. Lưu vào Netlify: `TELEGRAM_BOT_TOKEN`.
2. Mỗi người nhận tin: mở bot vừa tạo, nhắn `/start`; nhắn **@userinfobot** để biết *chat ID* của mình. Muốn gửi vào nhóm: thêm bot vào nhóm, chat ID nhóm bắt đầu bằng dấu `-`.
3. Admin → **Cài đặt → Nhận thông báo**: nhập các chat ID → **Gửi tin thử Telegram** → **Lưu**.

### 6. Google Drive / Sheets / Gmail
1. https://console.cloud.google.com → tạo project → **APIs & Services → Library**: bật **Google Drive API**, **Google Sheets API**, **Gmail API**.
2. **OAuth consent screen**: loại *External*, thêm email của chủ vào *Test users* (hoặc *Publish app* để token không hết hạn sau 7 ngày). Scopes: `drive.file`, `spreadsheets`, `gmail.send`.
3. **Credentials → Create credentials → OAuth client ID** (Web application). Authorized redirect URI: `https://<tên-miền>/api/google/callback`.
4. Netlify: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY` (`openssl rand -base64 32`), `CRON_SECRET` (`openssl rand -hex 32`) → deploy lại.
5. Admin → **Đồng bộ Drive → Kết nối Google Drive**, đăng nhập bằng tài khoản Google của chủ. Website tự tạo thư mục, Google Sheet và đồng bộ toàn bộ. Email báo khách mới gửi bằng chính Gmail này tới địa chỉ nhập ở Cài đặt.

## Hạn mức gói miễn phí cần lưu ý

| Dịch vụ | Giới hạn | Cách giữ trong hạn mức |
| --- | --- | --- |
| Supabase DB | 500 MB | Dữ liệu chữ rất nhỏ; theo dõi ở Admin → Đồng bộ Drive |
| Supabase Storage | 1 GB | Chỉ giữ ảnh WebP đã nén; ảnh gốc chuyển sang Drive rồi xoá khỏi Supabase |
| Supabase băng thông | 5 GB/tháng | Ảnh có cache dài hạn; xem ở Supabase → Usage |
| Supabase tạm dừng | sau 7 ngày không hoạt động | Workflow `supabase-keepalive` |
| Supabase sao lưu | không có ở gói Free | Excel mỗi đêm + pg_dump mỗi đêm lên Google Drive |
| Netlify | băng thông và lượt gọi hàm theo gói Free | Trang tĩnh/ISR; xem mục Usage trên Netlify |

## Bảo mật

- Phân quyền ở **cả** server action (`requireRole`) **và** RLS trong Postgres; `supabase/tests/rls.test.sql` kiểm tra.
- Service role key chỉ dùng ở server (`server-only`). Token Google mã hoá AES-256-GCM.
- Header bảo mật (CSP, X-Frame-Options, Referrer-Policy…): `src/lib/security/headers.ts`.
- Nội dung người dùng không render HTML thô; bài viết Tiptap chỉ dựng các khối cho phép.
- Form công khai: zod, bẫy bot, giới hạn tần suất (bình luận 3 lần / 10 phút / IP), Turnstile (khi có khoá); Storage giới hạn loại và dung lượng file.
- Không commit `.env*` (trừ `.env.example`).

## Ra mắt chính thức (checklist)

1. Thay dữ liệu mẫu: dự án và ảnh thật, số liệu, cảm nhận khách hàng, đơn giá, nội dung "Về chúng tôi".
2. Điền địa chỉ, email, bản đồ trong Cài đặt.
3. Gắn tên miền (Netlify → Domain management), cập nhật `NEXT_PUBLIC_SITE_URL`, Supabase URL Configuration, Google redirect URI.
4. Đặt `NEXT_PUBLIC_ALLOW_INDEXING=true`, deploy lại; khai báo sitemap trên Google Search Console.
