/**
 * Nội dung các trang giới thiệu. CHỦ DOANH NGHIỆP CẦN XEM LẠI và bổ sung thông tin thật
 * (câu chuyện, đội ngũ, giải thưởng). Không đưa thông tin chưa được xác nhận lên web.
 */

export const about = {
  intro:
    "MINHAT Design là đơn vị thiết kế nội thất, kiến trúc và thi công trọn gói. Chúng tôi tin mỗi ngôi nhà nên phản ánh nếp sống và cá tính của người ở: không chạy theo xu hướng, mà bền bỉ với thời gian.",
  story: [
    "Mỗi dự án bắt đầu bằng việc lắng nghe: gia đình có mấy thành viên, sinh hoạt thế nào, yêu điều gì ở ngôi nhà cũ và muốn thay đổi điều gì.",
    "Từ đó, đội ngũ kiến trúc sư đề xuất bố cục, vật liệu và ánh sáng phù hợp với ngân sách, dựng phối cảnh 3D để gia chủ thấy trước không gian của mình, rồi theo sát công trình đến ngày bàn giao.",
  ],
  values: [
    { title: "Lắng nghe trước", text: "Thiết kế xuất phát từ nếp sinh hoạt của gia chủ, không từ một mẫu có sẵn." },
    { title: "Minh bạch", text: "Dự toán rõ ràng theo hạng mục, tiến độ được cập nhật thường xuyên." },
    { title: "Bền vững", text: "Ưu tiên vật liệu tốt, chi tiết dễ bảo trì, không gian dùng được lâu dài." },
  ],
  // TODO(chủ doanh nghiệp): thêm đội ngũ thật (tên, vai trò, ảnh) và giải thưởng (nếu có)
  team: [] as { name: string; role: string; photo?: string }[],
  awards: [] as { year: string; title: string }[],
};

export const services = [
  {
    slug: "thiet-ke-noi-that",
    title: "Thiết kế nội thất",
    text: "Bố trí công năng, phối cảnh 3D từng không gian, chọn vật liệu, màu sắc, ánh sáng và đồ rời; hồ sơ kỹ thuật chi tiết để thi công.",
    items: ["Khảo sát, đo đạc hiện trạng", "Mặt bằng bố trí công năng", "Phối cảnh 3D từng phòng", "Hồ sơ kỹ thuật & dự toán"],
  },
  {
    slug: "thiet-ke-kien-truc",
    title: "Thiết kế kiến trúc",
    text: "Nhà phố, biệt thự, cải tạo: giải pháp mặt bằng, thông gió, lấy sáng, mặt tiền và hồ sơ xin phép xây dựng.",
    items: ["Ý tưởng mặt bằng & hình khối", "Phối cảnh mặt tiền", "Hồ sơ kiến trúc, kết cấu, điện nước", "Hỗ trợ hồ sơ xin phép xây dựng"],
  },
  {
    slug: "thi-cong-tron-goi",
    title: "Thi công trọn gói",
    text: "Một đầu mối từ thiết kế đến bàn giao: sản xuất đồ gỗ, thi công hoàn thiện, giám sát chất lượng và bảo hành.",
    items: ["Sản xuất đồ gỗ nội thất", "Thi công hoàn thiện", "Giám sát, nghiệm thu từng hạng mục", "Bảo hành sau bàn giao"],
  },
];
