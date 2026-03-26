# Witchy Bakery – Frontend Setup Guide

## Cấu trúc dự án (sau khi cập nhật)

```
app/
├── auth/
│   ├── login/page.tsx         ✅ Kết nối API đăng nhập
│   ├── register/page.tsx      ✅ Kết nối API đăng ký
│   └── forgot-password/page.tsx
├── cart/page.tsx              ✅ Giỏ hàng API thật
├── checkout/
│   ├── page.tsx               ✅ Thanh toán COD/VNPay/MoMo
│   └── success/page.tsx       ✅ Callback sau thanh toán
├── orders/
│   ├── page.tsx               ✅ Danh sách đơn hàng
│   └── [id]/page.tsx          ✅ Chi tiết đơn hàng
├── products/
│   ├── page.tsx               ✅ Danh sách + lọc + phân trang
│   └── [id]/page.tsx          ✅ Chi tiết + variants + reviews
├── profile/page.tsx           ✅ Tài khoản cá nhân
├── context/
│   ├── AuthContext.tsx         ✅ Auth state (JWT)
│   └── CartContext.tsx         ✅ Cart state (API)
└── lib/
    └── api.ts                  ✅ Toàn bộ API endpoints
```

## Cài đặt

### 1. Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb+srv://...
ACCESS_TOKEN_SECRET=your_secret_here
VNPAY_TMN_CODE=your_code
VNPAY_SECRET=your_secret
VNPAY_RETURN_URL=http://localhost:3000/checkout/success
```

### 2. Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Chạy dự án
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend  
npm install && npm run dev
```

## Luồng hoạt động

1. **Đăng ký** → POST /api/auth/signUp
2. **Đăng nhập** → POST /api/auth/signIn → lưu accessToken localStorage
3. **Xem sản phẩm** → GET /api/products?page=1&limit=12&category=...
4. **Thêm giỏ** → POST /api/cart/add (cần auth)
5. **Checkout** → POST /api/orders/from-cart → redirect payment
6. **Thanh toán VNPay** → GET /api/vnpay/:orderId → redirect URL
7. **Callback** → /checkout/success?vnp_ResponseCode=00

## Lưu ý
- Backend dùng `refreshToken` cookie + `accessToken` trong body
- Frontend lưu `accessToken` vào localStorage
- Cart được đồng bộ với server khi user đăng nhập
- Trang Admin chưa phát triển (để riêng)
- Tính năng AI Custom Cake chưa phát triển (để riêng)
