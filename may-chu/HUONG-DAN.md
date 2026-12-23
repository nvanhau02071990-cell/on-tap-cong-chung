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

- Mỗi bài thi thử hoặc đề mẫu đạt, từ 40 câu trở lên, được cộng 1. Mỗi đề mẫu chỉ tính một lần cho mỗi tên.
- Bằng điểm thì ai tới số đó trước xếp trên.
- Cùng một tên trên nhiều máy được cộng chung (không phân biệt chữ hoa, chữ thường).
- Trang không có mật khẩu nên không ngăn được người khác dùng trùng tên hoặc cố ý gửi điểm giả. Xóa dòng trong trang tính "Dat" là bảng xếp hạng bớt bài đó.

Sửa `Code.gs` thì phải vào **Triển khai > Quản lý các tùy chọn triển khai**, sửa bản đang có và chọn **Phiên bản mới**; địa chỉ giữ nguyên.
