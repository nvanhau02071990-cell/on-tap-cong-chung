# Nối bảng xếp hạng với Google Sheet

Làm một lần, khoảng 5 phút, bằng tài khoản Google của chủ trang.

1. Mở https://sheets.new, đặt tên bảng tính là "Điểm ôn tập công chứng".
2. Menu **Tiện ích mở rộng > Apps Script**. Xóa hết mã có sẵn, dán toàn bộ nội dung file `Code.gs`, bấm **Lưu**.
3. Bấm **Triển khai > Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi bằng danh tính: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm **Triển khai**, cấp quyền khi Google hỏi, rồi chép **URL ứng dụng web** (kết thúc bằng `/exec`).
5. Trong `index.html`, dán địa chỉ đó vào dòng `const MAY_CHU='';`.

## Quy tắc tính

- Đạt theo khoản 1 Điều 30 Thông tư 06/2025/TT-BTP (sửa đổi bởi Thông tư 17/2026/TT-BTP): dự đủ 02 bài, Bài 1 đúng từ 50% và Bài 2 đúng từ 70% số câu. Mỗi kỳ đạt được cộng 1.
- Thi riêng từng bài và đề mẫu chỉ để luyện, không tính.
- Bằng điểm thì ai tới số đó trước xếp trên.
- Cùng một tên trên nhiều máy được cộng chung (không phân biệt chữ hoa, chữ thường).
- Trang không có mật khẩu nên không ngăn được người khác dùng trùng tên hoặc cố ý gửi điểm giả. Xóa dòng trong trang tính "KyDat" là bảng xếp hạng bớt kỳ đó.

Sửa `Code.gs` thì phải vào **Triển khai > Quản lý các tùy chọn triển khai**, sửa bản đang có và chọn **Phiên bản mới**; địa chỉ giữ nguyên.
