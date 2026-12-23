# Ôn tập công chứng

Trang luyện thi trắc nghiệm kiểm tra kết quả tập sự hành nghề công chứng (theo Thông tư 17/2026/TT-BTP): thi thử Bài 1 và Bài 2 có đồng hồ đếm ngược, luyện theo chủ đề, ôn câu sai, xem tiến độ.

- Dùng trực tuyến: https://nvanhau02071990-cell.github.io/on-tap-cong-chung/
- Không cần đăng nhập. Tiến độ học lưu trên trình duyệt của từng người; bảng xếp hạng chỉ lưu tên tự đặt và các kỳ kiểm tra đạt.

## Cấu trúc

- `index.html`: giao diện và toàn bộ logic.
- `data/*.js`: các bộ câu hỏi. Mỗi file gọi `PACK(...)` rồi `Q(bai, chu_de, cau_hoi, [A,B,C,D], dap_an_0_3, giai_thich, can_cu)`.
- Thêm bộ mới: tạo file trong `data/` và thêm một dòng `<script src="data/...">` trong `index.html`.
- `may-chu/`: máy chủ ghi điểm cho bảng xếp hạng (Google Apps Script) và hướng dẫn cài đặt.
- `mau-cau-hoi.csv`: file mẫu để nhập câu hỏi từ Excel.

Câu hỏi được soạn từ văn bản pháp luật, chỉ dùng để ôn tập; khi áp dụng thực tế cần đối chiếu văn bản gốc mới nhất.
