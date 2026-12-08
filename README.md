# Portfolio — Hoàng Hoa Ngọc

Portfolio dạng hành lang lưới 3D (WebGL, three.js): lối vào → 8 phòng dự án → Contact lơ lửng cuối hành lang. Có chế độ sáng/tối (nút mặt trăng/mặt trời, mặc định theo hệ thống).

## Mở xem
- Nhấp đúp `Mo portfolio.bat`. Trình duyệt tự mở http://localhost:5178. Đóng cửa sổ đen để tắt.
- Không mở trực tiếp `index.html` bằng nhấp đúp: WebGL không đọc được ảnh/video qua `file://`.
- Cần Python và internet (tải three.js và font từ CDN).

## Sửa nội dung
- Chữ của từng dự án (challenge, approach, role, năm, khách hàng): `assets/js/data.js`
- Tên, email, số điện thoại, ảnh chân dung: phần `PROFILE` đầu file `assets/js/data.js`
- Ảnh/video trên tường mỗi phòng: mục `wall`. Trang phụ: mục `gallery`.
- `accent`: màu nhấn của phòng (ô vuông nhỏ, viền lưới quanh phòng).
- `extras`: ảnh/video phụ trên trần (`ceiling`) và sàn (`floor`).
- `scene: 'tunnel'` + `tunnel`: danh sách video phủ 2 tường, trần, sàn (Ads motion).
- `scene: 'columns'` + `columns`: ảnh được cắt thành các cột chạy dọc (On-media channel).

## Thêm file mới vào thư mục dự án
Sau khi thêm ảnh/video hoặc file `.touch.json`, chạy lại:

    python tools/build_media.py

Lệnh này tạo poster cho video và cập nhật `assets/js/media.js`.

## Điều khiển
Cuộn chuột / phím mũi tên / vuốt để đi tiếp. Bấm vào tác phẩm hoặc "Enter the room" để xem chi tiết. Esc để đóng.
