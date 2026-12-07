# MINHAT Design – Website

Website trình bày thiết kế nội thất & kiến trúc của **MINHAT Design – Thiết Kế & Thi Công**: trang cho khách xem dự án và đăng ký tư vấn, kèm trang quản trị (/admin) để quản lý dự án, hình ảnh, bình luận và khách đăng ký.

## Dành cho Dev: bắt đầu từ đây

1. Đọc **[docs/PROMPTS.md](docs/PROMPTS.md)**: toàn bộ yêu cầu, chia thành Prompt 0 → 16.
2. **Prompt 0** là bối cảnh chung: thương hiệu, stack (Next.js 15 + Supabase Free + Netlify Free — chỉ dùng dịch vụ miễn phí), mô hình dữ liệu và quy tắc. Đọc kỹ hoặc dán vào đầu mỗi phiên làm việc với AI coding.
3. Làm lần lượt từ Prompt 1. Mỗi prompt có tiêu chí nghiệm thu; checklist tổng ở cuối file.
4. Logo vector: [docs/brand](docs/brand) (`logo-mark-silver.svg` dùng trên nền tối, `logo-mark-dark.svg` dùng trên nền sáng).

## Chạy thử trên máy (local)

Yêu cầu: Node.js 22, npm.

```bash
npm install
cp .env.example .env.local   # điền NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm run dev                  # http://localhost:3000
```

Chưa có Supabase vẫn chạy được giao diện: header/footer dùng thông tin liên hệ mặc định.

### Cơ sở dữ liệu (Supabase Free, vùng Singapore)

1. Tạo project tại supabase.com (gói Free, region **Southeast Asia (Singapore)**).
2. Authentication → Sign In / Providers: **tắt "Allow new users to sign up"** (không có đăng ký công khai).
3. Chạy migration + seed, chọn một trong hai cách:
   - CLI: `npx supabase link --project-ref <ref>` → `npx supabase db push` → dán `supabase/seed.sql` vào SQL Editor.
   - Thủ công: dán lần lượt các file trong `supabase/migrations/` (theo thứ tự tên) rồi `supabase/seed.sql` vào SQL Editor.
4. Tạo tài khoản admin đầu tiên: điền `ADMIN_EMAIL`, `ADMIN_PASSWORD` trong `.env.local` rồi `npm run seed:admin`.
5. Giữ dự án Free không bị tạm dừng: thêm secret `SUPABASE_URL`, `SUPABASE_ANON_KEY` vào GitHub repo (workflow `.github/workflows/supabase-keepalive.yml` chạy mỗi ngày).

Kiểm thử migration + RLS trên một Postgres trống (không phải Supabase):

```bash
PGURL=postgres://postgres@localhost:5432/minhat_test npm run test:db
```

### Lệnh hay dùng

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Chạy dev |
| `npm run build` | Build production |
| `npm run lint` / `npm run typecheck` | Kiểm tra code |
| `npm run seed:admin` | Tạo/cập nhật tài khoản admin |
| `npm run test:db` | Chạy migration + seed + test RLS trên Postgres cục bộ |

## Cấu trúc thư mục

```
src/app/(site)/        Trang khách (layout header + footer)
src/app/layout.tsx     Font Montserrat + Be Vietnam Pro, i18n, metadata
src/app/globals.css    Design tokens (màu, font, bo góc, khoảng cách) – Tailwind v4 @theme
src/components/        brand/ (logo), layout/ (header, footer, menu mobile), ui/ (shadcn)
src/lib/supabase/      Client cho trình duyệt, server, middleware, service role (chỉ server)
src/lib/image-loader.ts  Loader ảnh: srcset từ 3 bản WebP 480/1280/2560 (không dùng dịch vụ tối ưu ảnh của host)
src/lib/site-settings.ts Đọc site_settings công khai (cache, tag "site-settings")
src/i18n/, messages/   next-intl (hiện có tiếng Việt)
supabase/migrations/   Lược đồ, RLS, Storage
supabase/seed.sql      12 danh mục, 6 dự án mẫu (ảnh Unsplash), cài đặt trang
supabase/tests/        Test RLS chạy trên Postgres cục bộ
public/brand/          Logo đầy đủ (logo.svg nền sáng, logo-silver.svg nền tối) và chữ lồng
```

## Triển khai

Netlify gói Free (`netlify.toml`): nối repo GitHub, khai báo biến môi trường như `.env.example`. Tạm dùng tên miền `*.netlify.app`.

## Cách làm việc

- Mỗi đầu việc (Prompt) làm trên một nhánh riêng, ví dụ `prompt-01-khoi-tao`, rồi mở Pull Request vào `main`.
- Câu hỏi, vướng mắc: mở **Issue** trong repo này.
- Không commit file `.env` hay khoá bí mật; dùng `.env.example`.

## Liên hệ

- Hotline / Zalo: 093 266 27 06
- Facebook: https://www.facebook.com/MINHATdesign
