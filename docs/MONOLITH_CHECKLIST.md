# Checklist chuẩn hoá kiến trúc Modular Monolith

Nhánh: `monolith` (tách từ `develop` tại commit `a3d023f`)

## Tiến độ

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| 0 | Chuẩn bị, đo mức nền | ✅ Xong |
| 1 | Core | ✅ Xong, chờ kiểm tra tay |
| 2 | Shared | ✅ Xong, chờ kiểm tra tay |
| 3 | Feature mẫu: `news` | ✅ Xong, chờ duyệt |
| 4 | Các feature còn lại | ✅ Xong, chờ kiểm tra tay |
| 5 | Gỡ phụ thuộc chéo | ✅ Xong, chờ kiểm tra tay |
| 6 | Khoá ranh giới bằng ESLint | ✅ Xong |
| 7 | Test | ✅ Xong |

## 6 nguyên tắc kiến trúc

1. Feature không được phụ thuộc trực tiếp vào feature khác.
2. Shared không chứa business logic của từng feature.
3. Core chứa các capability dùng chung ở cấp ứng dụng.
4. UI component không phụ thuộc API nghiệp vụ.
5. Mỗi feature có thể phát triển và kiểm thử tương đối độc lập.
6. Không tạo abstraction chỉ vì nghĩ rằng có thể cần trong tương lai.

## Cấu trúc đích

```
src/
  app/        # router, providers, layouts, header, trang ghép nhiều feature
  core/       # auth, http, storage, notification, location, theme, spinner
  shared/     # ui thuần, utils format
  features/
    catalog/    # sản phẩm, danh mục, tìm kiếm, banner (cả phần admin)
    sales/      # giỏ hàng, voucher, thanh toán, đơn hàng
    account/    # hồ sơ, sổ địa chỉ, đổi mật khẩu
    reviews/    # bình luận, đánh giá
    news/
    marketing/  # sự kiện, LeadForm, tư vấn
    reporting/  # dashboard, import, doanh số
```

Chiều phụ thuộc: `app` → `features` → `core` → `shared`.

Phần admin nằm trong feature tương ứng. Giỏ hàng, voucher và thanh toán gộp trong `sales`.

## Giai đoạn 0: Chuẩn bị

- [x] Xác nhận nhánh `monolith` sạch, không còn file sửa dở
- [x] Build production chạy được
- [x] Type check chạy được
- [x] Ghi lại kết quả test hiện tại
- [x] Lập checklist này

### Mức nền

Các giai đoạn sau không được làm kết quả xấu đi so với bảng này.

| Hạng mục | Kết quả |
|---|---|
| `npm run build` | Thành công, 1 warning (`ProductItem.tsx`: `addToCart` không dùng) |
| Type check | 68 file, 0 lỗi |
| Test | 1 suite fail (Jest không đọc được `query-string` dạng ESM), 0 test chạy |
| JS chính (gzip) | 793.33 kB |
| CSS chính (gzip) | 74.43 kB |

Ghi chú: `tsconfig.json` được giữ nguyên theo quyết định của chủ dự án. `npx tsc --noEmit` báo lỗi cấu hình (`moduleResolution: bundler` cần TypeScript 5, dự án dùng 4.9.5), nên type check được chạy bằng script tạm, chỉ ghi đè thành `node` trong bộ nhớ.

## Giai đoạn 1: Core

- [x] `core/auth`: `useAuth`, kiểm tra JWT, route guard, `USER_ROLE`; mọi chỗ xoá token dùng chung hàm trong `useAuth`
- [x] `core/http`: axios instance và interceptor
- [x] `core/storage`: Firebase config, `uploadImage`, `ImagePickerDialog`
- [x] `core/notification`: Telegram
- [x] `core/location`: API địa giới Việt Nam
- [x] `core/theme`, `core/spinner`
- [x] Bỏ 2 file `environments/` rỗng. Không tạo `core/config` vì chưa có gì để đặt vào (nguyên tắc 6)
- [x] Type check 0 lỗi; build đạt, vẫn 1 warning cũ; CSS không đổi; JS giảm 160 B
- [x] `core` không import ngược ra ngoài `core`
- [ ] Kiểm tra tay: đăng nhập, đăng xuất, chặn quyền admin, upload ảnh, form tư vấn, chọn địa chỉ, sáng/tối

Vấn đề có sẵn, chưa sửa: khi upload ảnh ở danh mục hoặc tin tức bị lỗi, spinner không tắt.

## Giai đoạn 2: Shared

- [x] `shared/ui`: `StarRating`
- [x] `shared/styles`: toàn bộ style dùng chung
- [x] `shared/utils`: `formatNumber`, `formatCurrency`, `formatDate`, `formatDateParam`, `isValidPhone`
- [x] `shared` không import ra ngoài `shared`
- [x] Đối chiếu 65 trường hợp giữa hàm mới và hàm cũ: không khác biệt
- [x] Type check 0 lỗi; build đạt, vẫn 1 warning cũ; CSS không đổi
- [ ] Kiểm tra tay: giá tiền, ngày, kiểm tra số điện thoại, sao đánh giá

Cố ý chưa gộp, vì cách xử lý khác nhau: ngày kèm giờ (tư vấn, bình luận), định dạng `de-DE` ở chi tiết sản phẩm, các chỗ dùng `moment`.

`Footer`, `SocialBubbles` chứa nội dung riêng của cửa hàng nên sẽ vào `app`, không vào `shared`. Ảnh trong `images/`, `icons/` sẽ chuyển cùng nơi sử dụng ở giai đoạn 4.

## Giai đoạn 3: Feature mẫu `news`

- [x] Chuyển màn hình khách và admin vào `features/news`
- [x] Tách API tin tức khỏi `api.service`
- [x] Tách type tin tức khỏi `interface`
- [x] `news` chỉ import `core` và thư viện ngoài
- [x] Bỏ 2 file SCSS rỗng của màn hình admin
- [x] Type check 0 lỗi; build đạt, vẫn 1 warning cũ; CSS không đổi
- [ ] Kiểm tra tay: danh sách, chi tiết, tin liên quan, thêm, sửa, xoá
- [ ] Chủ dự án duyệt cách tổ chức

### Quy ước cho mỗi feature

```
features/<tên>/
  index.ts      # cổng công khai, bên ngoài chỉ import từ đây
  api.ts        # các lời gọi API của feature
  types.ts      # type của feature
  storefront/   # màn hình khách hàng
  admin/        # màn hình quản trị
```

Chỉ tạo file hoặc thư mục khi feature thực sự có nội dung cho nó (nguyên tắc 6).

## Giai đoạn 4: Các feature còn lại

- [x] `reviews`
- [x] `marketing`
- [x] `account`
- [x] `reporting`
- [x] `catalog`
- [x] `sales`
- [x] Chuyển router, providers, layouts, header vào `app`
- [x] Xoá `components/`, `services/`, `constants/`, `custom-hook/`, `layouts/` cũ
- [x] Route dùng chung vào `core/routing`, thông tin cửa hàng vào `core/config`
- [x] 55/55 hàm API giữ nguyên nội dung so với trước tái cấu trúc
- [x] Không có vòng lặp import, không có phụ thuộc ngược tầng
- [x] Type check 0 lỗi; build đạt, vẫn 1 warning cũ
- [x] CSS: 0 khác biệt về giá trị thắng của cùng selector
- [x] 29 route render trên trình duyệt chạy ngầm (chặn mạng ngoài), không lỗi JavaScript
- [ ] Kiểm tra tay toàn bộ mục "Kiểm tra tay" với backend thật

Ghi chú:
- `PurchaseHistory` thuộc `sales` vì là dữ liệu đơn hàng; `app` vẫn đặt nó trong trang tài khoản.
- Đã xoá `EventLandingAppleWatch`, 3 ảnh và `logo.svg` không nơi nào dùng (chủ dự án đồng ý).

## Giai đoạn 5: Gỡ phụ thuộc chéo

- [x] Chi tiết sản phẩm nhận đánh giá, LeadForm, thêm giỏ hàng từ `app`
- [x] Thanh toán nhận địa chỉ và thông tin sản phẩm từ `app`
- [x] Trang sửa voucher nhận danh mục sản phẩm từ `app`
- [x] Bỏ `useCart` và callback thêm giỏ không bao giờ được gọi trong `ProductItem`
- [x] `app` chỉ import feature qua `index.ts`
- [x] Không còn import trực tiếp giữa các feature (0)
- [x] Type check 0 lỗi; build không còn warning
- [x] So sánh trước/sau với API giả: nội dung hiển thị, giỏ hàng và request giống hệt
- [ ] Kiểm tra tay: chi tiết sản phẩm, thêm giỏ, gửi đánh giá, thanh toán, sửa voucher

Các trang ghép nằm ở `src/app/pages/`: `ProductDetailPage`, `PaymentPage`, `VoucherDetailPage`.

## Giai đoạn 6: Khoá ranh giới

- [x] Thêm luật `import/no-restricted-paths` và `no-restricted-imports` trong `.eslintrc.js`
- [x] `app` chỉ được import feature qua `index.ts`
- [x] `shared` không được dùng `axios`, `firebase`
- [x] Thử 7 import sai: luật báo đủ 7; build thất bại khi có vi phạm
- [x] Thêm lệnh `npm run lint`; code hiện tại đạt, 0 warning
- [x] Cập nhật README về cấu trúc và quy tắc

## Giai đoạn 7: Test

- [x] Sửa cấu hình Jest cho thư viện ESM
- [x] Thay test mẫu của CRA
- [x] Test cho auth, giỏ hàng, voucher, 3 trang ghép, hàm tiện ích
- [x] Toàn bộ test pass: 5 suite, 16 test
- [x] Chạy được riêng từng feature (`npm test -- features/sales`)

Chưa có test riêng: `account`, `catalog`, `marketing`, `news`, `reporting`, `reviews` (một phần được chạm tới qua test trang ghép). CI hiện chưa chạy lint và test.

## Kiểm tra tay

Chạy lại các luồng liên quan sau mỗi giai đoạn có thay đổi code.

### Khách hàng
- [ ] Trang chủ: banner, danh sách sản phẩm
- [ ] Danh mục: lọc, sắp xếp
- [ ] Tìm kiếm sản phẩm
- [ ] Chi tiết sản phẩm: ảnh, bình luận, gửi đánh giá, form tư vấn
- [ ] Giỏ hàng: thêm, đổi số lượng, xoá, áp voucher
- [ ] Thanh toán: mua ngay và mua từ giỏ, chọn địa chỉ, đặt hàng
- [ ] Đăng ký, đăng nhập, đăng xuất
- [ ] Tài khoản: sổ địa chỉ, đổi mật khẩu, lịch sử mua hàng
- [ ] Tin tức: danh sách, chi tiết
- [ ] Trang sự kiện: gửi form
- [ ] Đổi giao diện sáng/tối

### Admin
- [ ] Đăng nhập, chặn tài khoản không phải admin, đăng xuất
- [ ] Dashboard
- [ ] Banner, danh mục, sản phẩm: thêm, sửa, xoá, chọn và upload ảnh
- [ ] Đơn hàng: xem, đổi trạng thái
- [ ] Voucher: thêm, sửa, xoá
- [ ] Tin tức: thêm, sửa, xoá
- [ ] Bình luận: duyệt, xoá
- [ ] Tư vấn, import, lịch sử import, doanh số
