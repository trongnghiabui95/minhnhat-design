# Hướng dẫn sử dụng trang quản trị MINHAT Design

Dành cho chủ doanh nghiệp và nhân viên quản lý website. Ảnh minh hoạ dùng dữ liệu mẫu.

- Trang quản trị: **https://minhatdesign.netlify.app/admin** (đổi theo tên miền thật khi có). Website không có nút đăng nhập cho khách: gõ thẳng địa chỉ này và lưu vào bookmark.
- Trang hướng dẫn này luôn mở được ở menu **Hướng dẫn** (cuối menu trái).
- Vai trò:
  - **Quản trị viên (admin)**: toàn quyền, gồm xoá dự án, Cài đặt, Người dùng, Đồng bộ Drive.
  - **Biên tập viên (editor)**: viết và sửa dự án, bài viết, ảnh, danh mục; duyệt bình luận; xử lý khách. Không xoá được dự án, không vào Cài đặt / Người dùng / Đồng bộ Drive.

---

## 1. Đăng nhập

![Đăng nhập](../public/huong-dan-admin/01-dang-nhap.jpg)

1. Mở `/admin/login`, nhập email và mật khẩu.
2. Quên mật khẩu: bấm **Quên mật khẩu?**, nhập email, mở link trong email để đặt mật khẩu mới.
3. Sai mật khẩu 5 lần trong 15 phút sẽ bị tạm khoá 15 phút.
4. **Nên bật xác thực 2 lớp** cho tài khoản admin: góc trên phải → ảnh đại diện → **Tài khoản & bảo mật** → **Bật xác thực 2 lớp**, quét mã QR bằng ứng dụng Google Authenticator (hoặc Authy) và nhập mã 6 số. Từ đó, mỗi lần đăng nhập cần thêm mã 6 số trên điện thoại.

## 2. Tổng quan

Trang đầu tiên sau khi đăng nhập gồm:
- Số dự án, lượt xem 30 ngày, khách mới tuần này, bình luận chờ duyệt.
- Biểu đồ lượt xem và khách đăng ký theo ngày.
- 5 khách mới nhất (nút **Đã liên hệ**) và 5 bình luận chờ duyệt (nút **Duyệt** / **Spam**).
- Nhật ký: ai đã làm gì, lúc nào.

## 3. Đăng dự án mới

![Danh sách dự án](../public/huong-dan-admin/02-danh-sach-du-an.jpg)

1. Menu **Dự án** → **Thêm dự án**.
2. Tab **Thông tin**: tên dự án (đường dẫn tự tạo, không dấu), tóm tắt, địa điểm, diện tích, năm, ngân sách (chữ hiển thị + **Ngân sách tối đa (triệu đồng)** dùng cho bộ lọc), loại công trình, kiến trúc sư phụ trách, tick các **danh mục** (phong cách, không gian).

   ![Form dự án](../public/huong-dan-admin/03-form-du-an.jpg)

3. Bấm **Lưu** để lưu nháp. **Phải lưu một lần thì tab Hình ảnh mới hiện ô tải ảnh.** Hệ thống tự lưu mỗi 30 giây khi có thay đổi; trên cùng hiện "Đã lưu lúc …".
4. Tab **Nội dung**: mong muốn của chủ nhà, giải pháp, bài viết (tiêu đề, in đậm, danh sách, trích dẫn, chèn ảnh của dự án, chèn video YouTube).
5. Tab **Vật liệu & màu**: gõ vật liệu rồi Enter; chọn màu bằng ô màu → **Thêm màu**.
6. Tab **Media**: link video YouTube, link tour 360° (Kuula, Matterport).
7. Tab **SEO**: tiêu đề và mô tả hiện trên Google (có đếm ký tự và xem trước).

   ![SEO](../public/huong-dan-admin/06-seo.jpg)

8. **Đăng**: đổi trạng thái thành **Đã đăng** rồi **Lưu**. Muốn hẹn giờ đăng thì chọn **Ngày giờ đăng** trong tương lai (giờ Việt Nam).
9. **Xem trước**: xem trang dự án như khách thấy, kể cả khi còn là nháp.
10. Bật **Nổi bật** để dự án hiện ở trang chủ.

Khác:
- **Nhân bản**: tạo bản sao (nháp) để làm dự án tương tự.
- **Lưu trữ**: ẩn khỏi website nhưng không xoá.
- **Xoá hẳn** (chỉ admin): mở dự án, **kéo xuống cuối trang**, bấm nút chữ đỏ **Xoá hẳn**, gõ lại đúng tên dự án để xác nhận.
- Trong danh sách: tick nhiều dự án để **Đăng / Ẩn / Lưu trữ** cùng lúc.

## 4. Ảnh dự án: tải lên, sắp xếp, ảnh bìa

![Quản lý ảnh](../public/huong-dan-admin/04-hinh-anh.jpg)

1. Mở dự án → tab **Hình ảnh** (lưu dự án trước nếu là dự án mới).
2. Kéo thả nhiều ảnh vào khung, hoặc bấm **Chọn ảnh**. Nhận JPG, PNG, WebP, HEIC (ảnh iPhone), tối đa 15 MB/ảnh. Mỗi ảnh có thanh tiến trình; website tự nén thành 3 cỡ cho nhanh.
3. **Sắp xếp**: kéo biểu tượng ⋮⋮ ở góc ảnh. Có thể dùng bàn phím: Tab tới biểu tượng, nhấn Space, dùng mũi tên, nhấn Space để thả.
4. **Ảnh bìa**: bấm ngôi sao ở góc phải ảnh.
5. **Mô tả ảnh (alt)**: luôn nhập (ví dụ "Phòng khách tông be với sofa vải"). Ô viền vàng là ảnh chưa có mô tả.
6. **Loại ảnh**:
   - *Thư viện*: ảnh thường.
   - *Trước* / *Sau*: cần 1 ảnh mỗi loại để hiện thanh trượt Trước/Sau.
   - *Mặt bằng*: hiện ở mục riêng.
7. **Xoá**: bấm thùng rác. Bản trên Google Drive được chuyển vào thùng rác Drive, không mất ngay.

Ảnh gốc chưa nén được tự chép sang Google Drive (mục 9), nên trên website chỉ giữ bản đã nén.

**Thư viện ảnh** (menu riêng): xem mọi ảnh, lọc theo dự án, lọc "chưa có mô tả", xoá nhiều ảnh, xoá file không còn dùng, xem dung lượng đã dùng / 1 GB (gói miễn phí).

## 5. Gắn điểm sản phẩm (hotspot)

![Gắn hotspot](../public/huong-dan-admin/05-hotspot.jpg)

1. Tab **Hình ảnh** → bấm biểu tượng ghim ở dưới ảnh.
2. Bấm lên vị trí trên ảnh để đặt chấm → nhập **Nhãn** (bắt buộc), mô tả, link sản phẩm → **Lưu điểm**.
3. Kéo chấm để di chuyển. Bấm chấm để sửa hoặc xoá.

Trên trang dự án, khách thấy các chấm tròn và bấm vào để xem thông tin.

## 6. Duyệt bình luận

![Bình luận](../public/huong-dan-admin/07-binh-luan.jpg)

- Bình luận mới **chưa hiện** trên website cho đến khi được duyệt.
- Menu **Bình luận**, tab **Chờ duyệt**:
  - **Duyệt**: hiện công khai.
  - **Spam**: ẩn, đưa vào tab Spam.
  - **Trả lời**: hiện ngay dưới bình luận, kèm huy hiệu "Kiến trúc sư".
  - **Xoá**: xoá vĩnh viễn.
- Tick nhiều bình luận để duyệt / spam / xoá cùng lúc.

## 7. Xử lý khách đăng ký tư vấn

![Khách liên hệ](../public/huong-dan-admin/08-khach-hang.jpg)

- Khi có khách gửi form, chủ doanh nghiệp nhận **tin Telegram** và **email** (nếu đã cài, xem mục 10). Khách luôn được lưu dù thông báo bị lỗi. Cột **Đã thông báo** cho biết email/Telegram đã gửi được chưa.
- Menu **Khách liên hệ**: khách mới tô đậm. Tìm theo tên hoặc số điện thoại, lọc theo ngày, trạng thái, dự án.
- Đổi trạng thái ngay trên danh sách: Mới → Đã liên hệ → Đã báo giá → Chốt / Mất.
- **Kanban**: kéo thẻ khách sang cột trạng thái mới.

  ![Kanban](../public/huong-dan-admin/09-kanban.jpg)

- Bấm tên khách để xem chi tiết: dự án quan tâm, **bộ sưu tập ý tưởng** khách gửi, **ghi chú nội bộ**, nút **Gọi** và **Zalo** tới khách.
- **Excel / CSV**: xuất danh sách theo bộ lọc đang chọn (ví dụ chọn khoảng ngày rồi bấm Excel).

## 8. Danh mục, bài viết, cài đặt, người dùng

- **Danh mục**:
  - Thêm / sửa phong cách, không gian, loại công trình.
  - Thêm ảnh đại diện và đoạn giới thiệu (hiện ở trang `/phong-cach/...`).
  - Kéo để sắp thứ tự.
- **Bài viết**: viết bài blog (cùng trình soạn thảo với dự án), có ảnh bìa và SEO.
- **Trang & Cài đặt** (chỉ admin):

  ![Cài đặt](../public/huong-dan-admin/10-cai-dat.jpg)

  - Thông tin công ty (địa chỉ, email, giờ làm việc, bản đồ Google Maps).
  - Hotline, Zalo, Facebook, Messenger. Sửa hotline ở đây là website đổi theo ở mọi nơi.
  - **Nhận thông báo**: email và Telegram chat ID, có nút **Gửi tin thử Telegram**.
  - Banner trang chủ, số liệu uy tín, quy trình, cảm nhận khách hàng (chỉ đăng cảm nhận thật), logo đối tác.
  - Đơn giá ước tính/m² cho trang Ước tính chi phí.
  - Bật/tắt đóng dấu logo lên ảnh.
- **Người dùng** (chỉ admin): mời nhân viên qua email (họ bấm link để đặt mật khẩu), đổi vai trò, khoá / mở khoá.
  - Email mời gửi bằng dịch vụ mặc định của Supabase, chỉ được vài thư mỗi giờ. Nếu báo giới hạn: tạo tài khoản trong Supabase → **Authentication → Users → Add user** (tick **Auto Confirm User**), rồi nhờ kỹ thuật gán vai trò.

## 9. Xem dữ liệu trên Google Drive

Website là nơi lưu chính. Google Drive là **bản sao một chiều** để chủ doanh nghiệp xem bằng Excel và sao lưu.

1. Menu **Đồng bộ Drive** → **Kết nối Google Drive** → đăng nhập bằng tài khoản Google của chủ → **Cho phép**. Chỉ làm một lần.
2. Website tự tạo thư mục **MINHAT Design - Du lieu website** trong Drive:
   - **MINHAT-du-lieu**: Google Sheet có các tab Du an, Hinh anh, Khach lien he, Binh luan, Danh muc, Cai dat, Nguoi dung.
   - **images/<tên-dự-án>/**: ảnh gốc chưa nén (01-…, 02-… theo thứ tự).
   - **Sao-luu/**: file Excel đầy đủ mỗi đêm lúc 02:00 (giữ 30 bản) và bản sao cơ sở dữ liệu.
3. **Mọi chỉnh sửa làm trên trang quản trị.** Sửa trong Google Sheet **không** thay đổi website và sẽ bị ghi đè ở lần đồng bộ sau.
4. Tải về dạng Excel: mở Google Sheet → **Tệp → Tải xuống → Microsoft Excel**, hoặc dùng file trong **Sao-luu/**.
5. Trang **Đồng bộ Drive** có các nút:
   - **Mở thư mục trên Drive**, **Mở Google Sheet**.
   - **Đồng bộ lại toàn bộ**: dựng lại Sheet và chép đủ ảnh còn thiếu.
   - **Xuất Excel ngay**.
   - **Thử lại việc lỗi**: xem chi tiết lỗi rồi cho chạy lại.
   - **Ngắt kết nối**.
6. Mục **Hạn mức gói miễn phí** cho biết dung lượng đã dùng. Vượt 80% sẽ có cảnh báo qua Telegram.

## 10. Câu hỏi thường gặp

- **Trang admin báo "Application error" hoặc trắng trang?** Thường do website vừa cập nhật. Bấm **Ctrl + F5** để tải lại. Nếu Chrome đang **dịch trang** (Google Dịch), tắt dịch cho website này: bấm biểu tượng dịch trên thanh địa chỉ → **Không bao giờ dịch trang web này**.
- **Bấm Lưu báo "Có lỗi xảy ra"?** Tải lại trang rồi thử lại. Vẫn lỗi thì chụp màn hình gửi bộ phận kỹ thuật.
- **Muốn bỏ dự án/bình luận/khách mẫu?** Dữ liệu ban đầu là mẫu để xem thử giao diện: xoá trong admin hoặc nhờ kỹ thuật xoá một lần.

- **Sửa xong mà website chưa đổi?** Dự án và cài đặt cập nhật ngay sau khi lưu. Nếu vẫn chưa thấy, tải lại trang (Ctrl+F5). Dự án hẹn giờ sẽ tự hiện trong vòng 1 giờ sau giờ hẹn.
- **Không nhận được tin Telegram?** Vào Cài đặt → Nhận thông báo → kiểm tra chat ID → **Gửi tin thử Telegram**. Trước đó phải nhắn `/start` cho bot của website một lần.
- **Không nhận được email thông báo?** Email gửi bằng Gmail của chủ qua kết nối Google, nên kiểm tra mục **Đồng bộ Drive** còn "Đã kết nối" không. Xem cả thư mục Spam.
- **Nhân viên nghỉ việc?** Người dùng → **Khoá** tài khoản đó.
- **Website báo sắp hết dung lượng?** Thư viện ảnh → **Xoá file không dùng**, và xoá ảnh trùng hoặc ảnh dự án đã lưu trữ lâu.
