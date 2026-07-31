# Sport Booking Admin

Trang quản trị React cho hệ thống đặt sân và bán sản phẩm thể thao.

## Yêu cầu

- Node.js 20 trở lên
- Backend Django đang chạy
- Tài khoản có role `admin` hoặc `staff`

## Cài đặt

Cài đặt thư viện:

```bash
npm install
```

Tạo file `.env` từ `.env.example`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Chạy môi trường phát triển:

```bash
npm run dev
```

Ứng dụng mặc định chạy tại:

```text
http://localhost:5173
```

Backend mặc định chạy tại:

```text
http://127.0.0.1:8000
```

## Kiểm tra

Kiểm tra ESLint:

```bash
npm run lint
```

Kiểm tra production build:

```bash
npm run build
```

## Chức năng hiện có

- Đăng nhập và giới hạn quyền admin/staff
- Dashboard tổng quan
- Quản lý sân
- Quản lý đặt sân
- Quản lý sản phẩm
- Quản lý đơn hàng
- Quản lý người dùng và phân quyền
- Quản lý voucher và trạng thái áp dụng
- Quản lý, tìm kiếm và kiểm duyệt đánh giá
- Gửi và quản lý thông báo theo người dùng hoặc vai trò
- Quản lý giao dịch, xác nhận thanh toán và hoàn tiền
- Báo cáo theo khoảng ngày, thống kê top và xuất CSV

Màn đánh giá sẽ được hoàn thiện ở nhánh tiếp theo.

## Quy trình Git

- `main`: phiên bản hoàn thiện và ổn định
- `develop`: nhánh tích hợp các chức năng
- `feature/*`: phát triển chức năng mới
- `fix/*`: sửa lỗi và đồng bộ API

Không push trực tiếp code đang phát triển vào `main`.
