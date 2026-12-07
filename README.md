# Trống đồng Ngọc Lũ – Trang tư liệu Bách khoa & Phòng trưng bày 3D (Lịch sử lớp 10)

**Nhóm thực hiện:**
- Phạm Quang Hoạch
- Nguyễn Anh Bảo
- Nguyễn Khánh An Bình

## Cấu trúc trang web
1. **Trang chủ giới thiệu kiểu Wiki (`index.html`):**
   - Mục lục dính bên trái, **Infobox hồ sơ hiện vật** bên phải và 9 mục tư liệu đầy đủ (bối cảnh văn hóa Đông Sơn, dòng thời gian phát hiện 1893–2012, cấu tạo 3 phần, bảng giải mã 16 vành hoa văn mặt trống, thuyền chiến & quai bện thừng, hợp kim & kỹ thuật đúc khuôn, phân loại Franz Heger 1902, bảng đối chiếu Ngọc Lũ – Hoàng Hạ – Cổ Loa – Sông Đà, ý nghĩa lịch sử và tài liệu tham khảo).
   - Ảnh minh họa độ phân giải cao (có phóng to Lightbox) chụp trực tiếp từ chính mô hình 3D.
   - Bấm vào bất kỳ nút **Mở mô hình 3D** hoặc liên kết **Soi 3D** theo từng mục sẽ mở thẳng vào phòng trưng bày 3D đúng vị trí hoa văn đó.

2. **Phòng trưng bày Mô hình 3D (`mo-hinh-3d.html`):**
   - **Không gian phòng trưng bày bảo tàng:** tường vữa màu đất nung, diềm hoa văn chim Lạc chạy quanh phòng, bản dập mờ mặt trống treo tường, sàn đá, bục tròn khảm đồng, đế sơn mài đỏ son viền vàng, đèn rọi từ trần và bụi sáng nhẹ.
   - **Mô hình Trống đồng Ngọc Lũ chuẩn tỉ lệ thật** (mặt Ø 79,3 cm, cao 63 cm, chân ~80 cm) với 16 vành hoa văn mặt trống đúc nổi 3D, 6 thuyền chiến trên tang, 8 ô chiến binh trên thân, 4 đôi quai bện thừng và lòng trống rỗng.
   - **Lộ trình Tham quan 10 điểm:** bấm chuột chuyển mục hoặc bấm trực tiếp vào số `2`–`9` trên trống 3D để camera tự bay tới đúng chi tiết, hiện **Điểm nổi bật** và **Thuyết minh hiện vật** (chỉnh cỡ chữ `A− / A+`).
   - Hỗ trợ đổi ánh sáng bảo tàng / ánh sáng rõ, xuất file mô hình **`.glb`**, và nút **◂ Giới thiệu** quay về trang chủ.

---

## Cách cập nhật lên GitHub / Vercel
Mở Terminal tại thư mục dự án và chạy 1 dòng sau:
```bash
git add . && git commit -m "Them trang gioi thieu wiki va phong trung bay 3D bao tang" && git push
```
Sau khi đẩy lên GitHub, **Vercel** (hoặc **GitHub Pages**) sẽ tự động cập nhật sau khoảng 20 giây – 1 phút.

## Cách chạy thử trên máy tính
```bash
python3 -m http.server 8000
```
Mở trình duyệt truy cập `http://localhost:8000` (trang giới thiệu) hoặc `http://localhost:8000/mo-hinh-3d.html` (phòng trưng bày 3D).
