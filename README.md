# Mô hình 3D Trống đồng Ngọc Lũ – Văn hóa Đông Sơn (Lịch sử lớp 10)

**Nhóm thực hiện:**
- Phạm Quang Hoạch
- Nguyễn Anh Bảo
- Nguyễn Khánh An Bình

## Giới thiệu
Trang web trưng bày mô hình 3D **Trống đồng Ngọc Lũ** (Bảo vật Quốc gia, loại I Heger, thời Văn Lang – Âu Lạc) dựng bằng WebGL / Three.js theo đúng tỉ lệ hiện vật thật (đường kính mặt 79,3 cm, cao 63 cm, chân ~80 cm):
- **Mặt trống:** ngôi sao nổi 14 cánh, họa tiết lông công và 16 vành hoa văn đồng tâm (nhà sàn mái cong, nhà mái vòm, cảnh giã gạo chày đôi, đánh dàn 4 trống đồng, người hóa trang lông chim, vành hươu – chim, vành 18 chim Lạc bay ngược chiều kim đồng hồ).
- **Tang & Thân trống:** 6 thuyền chiến Đông Sơn chở chiến binh, 8 ô chữ nhật khắc chiến binh trên thân, 4 đôi quai kép hoa văn bện thừng và lòng trống rỗng.
- **Vật liệu:** đồng thau cổ có lớp gỉ xanh (patina) và hoa văn đúc nổi 3D.
- **Chế độ Thuyết trình 10 bước:** bấm chuột để chuyển từng phần, camera tự xoay/phóng tới đúng chi tiết, hiển thị **Ý chính trình chiếu** và **Lời thuyết trình đọc trực tiếp** (có chỉnh cỡ chữ `A− / A+`).
- Hỗ trợ xuất file mô hình 3D **`.glb`** ngay trên trình duyệt.

---

## Cách đưa lên GitHub Pages để lấy link nộp cho giáo viên

### Cách 1: Đẩy bằng Git (nhanh nhất, repo đã khởi tạo sẵn)
1. Đăng nhập [github.com](https://github.com) → bấm dấu **`+`** góc phải trên → **New repository**.
2. Đặt tên repo là `trong-dong-ngoc-lu`, chọn **Public**, không tick thêm README → bấm **Create repository**.
3. Mở Terminal tại thư mục này và chạy (thay `TEN_TAI_KHOAN` bằng tên GitHub của bạn):
   ```bash
   git remote add origin https://github.com/TEN_TAI_KHOAN/trong-dong-ngoc-lu.git
   git push -u origin main
   ```
4. Vào trang repo trên GitHub → **Settings** → **Pages** (cột trái):
   - **Source:** chọn `Deploy from a branch`
   - **Branch:** chọn `main` và thư mục `/ (root)` → bấm **Save**.
5. Đợi khoảng 1–2 phút và tải lại trang **Settings → Pages**, bạn sẽ thấy link công khai dạng:
   ```
   https://TEN_TAI_KHOAN.github.io/trong-dong-ngoc-lu/
   ```
   Gửi link này cho giáo viên là xong (xem được trên cả máy tính lẫn điện thoại).

### Cách 2: Tải trực tiếp trên web GitHub (không cần dùng lệnh)
1. Tạo repo mới tên `trong-dong-ngoc-lu` (chế độ **Public**) trên [github.com](https://github.com).
2. Trong trang repo vừa tạo, bấm **uploading an existing file**.
3. Kéo thả toàn bộ các file và thư mục (`index.html`, `.nojekyll`, `css/`, `js/`, `lib/`, `README.md`) vào → bấm **Commit changes**.
4. Bật **Settings → Pages → Branch: `main` → Save** giống bước 4 ở trên.

---

## Cách chạy thử trên máy tính
Mở Terminal trong thư mục dự án và chạy:
```bash
python3 -m http.server 8000
```
Sau đó mở trình duyệt truy cập: `http://localhost:8000`

## Hướng dẫn sử dụng khi thuyết trình trên lớp
- Bấm nút **▶ Thuyết trình** (góc trên bên phải) để mở bảng 10 phần.
- Dùng chuột bấm **Tiếp theo ▸** / **◂ Trước**, hoặc bấm trực tiếp vào **số `2`–`9`** gắn trên trống 3D để camera tự bay tới chi tiết đó và hiện chữ để đọc.
- Có thể bấm phím **`→` / `Space`** (tiếp), **`←`** (quay lại), **`A+` / `A−`** (tăng giảm cỡ chữ lời đọc), hoặc nút **☀ Ánh sáng** để tăng độ sáng khi chiếu máy chiếu.
- Dùng chuột kéo để xoay tự do 360°, cuộn con lăn để phóng to/thu nhỏ.

## Nguồn tư liệu tham khảo
- Bảo tàng Lịch sử Quốc gia – Hồ sơ Bảo vật Quốc gia *Trống đồng Ngọc Lũ*
- Cục Di sản văn hóa (Bộ Văn hóa, Thể thao và Du lịch)
- Sách giáo khoa Lịch sử lớp 10 – *Văn minh Văn Lang – Âu Lạc*
