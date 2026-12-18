# Chuyển bảng và phân trang sang Ant Design

Phạm vi đợt này: 12 bảng và 9 thanh phân trang, dùng antd v5 (5.29.3). Bỏ hẳn PrimeReact và lazy loading để đợt sau.

## Giai đoạn 0: Chuẩn bị
- [x] Cài `antd@^5.29.3` (`npm install --force`, giống Dockerfile)
- [x] Type check, lint, build, `npm start` đạt
- [x] Ghi dung lượng nền (gzip): JS 795.88 kB, CSS 74.28 kB
- [x] Chụp 13 màn hình hiện trạng với API giả, ghi tham số của lần tải đầu
- [ ] Ghi tham số khi chuyển trang: làm cùng lúc chuyển từng màn hình, so với bản cũ

## Giai đoạn 1: Nền tảng
- [x] `app/theme.ts`
- [x] `ConfigProvider`: `App.tsx` (tiếng Việt), layout admin, layout khách (sáng/tối)
- [x] `shared/utils/pagination.ts`
- [x] Dựng thử `Table`, `Pagination` ở hai layout: CSS chung không làm méo
- Dung lượng sau giai đoạn này: JS 826.61 kB (+30.7 kB), CSS không đổi

## Giai đoạn 2 đến 7
- [x] GĐ 2: `Voucher` đã chuyển, tham số API khớp bản cũ (API giả). Cỡ chữ bảng admin 16px, ngày không ngắt dòng
  - JS sau giai đoạn này: 995.78 kB gzip (+199.9 kB so với mức nền)
- [x] GĐ 3: `ImportHistory`, `banner`, `advise`, `ProductCommentAdmin`, `NewsAdmin`, `Watch`. Phân trang, xoá dòng khớp bản cũ (API giả)
- [x] GĐ 4: `SaleRecordList`, `Category`. Phân trang, tìm kiếm, mở rộng dòng, sửa và xoá (cả danh mục con) khớp bản cũ (API giả)
- [x] GĐ 5: `Order`. Phân trang, tìm kiếm, lọc, mở rộng dòng, đổi trạng thái, xoá khớp bản cũ (API giả)
- [x] GĐ 6: phân trang `NewsList`, `PurchaseHistory`. Thử sáng/tối, desktop/mobile (API giả)
- [x] GĐ 7: đã xoá CSS bảng cũ, cập nhật README. Lint, type check, build, `npm start` đạt; 29/29 route không lỗi JavaScript
  - Dung lượng cuối (gzip): JS 942.2 kB (+146.3 kB so với mức nền), CSS 74.3 kB

## Kiểm tra tay với backend thật (trước khi merge)
- [ ] Mỗi bảng admin: dữ liệu hiện đủ cột, chuyển trang, đổi số dòng
- [ ] Tìm kiếm và lọc ở `Voucher`, bình luận, đơn hàng, đơn hàng online, tin tức, sản phẩm, tư vấn
- [ ] Thêm, sửa, xoá ở `Voucher`, `Category`, `Watch`, `banner`, `NewsAdmin`
- [ ] `Order`: mở dòng, đổi trạng thái, xoá đơn
- [ ] Trang khách: phân trang tin tức và lịch sử mua hàng, cả sáng/tối trên điện thoại
- [ ] Để ý console ở màn `Category` (lỗi `toString` có từ trước, chưa rõ nguyên nhân)

## Quy tắc phân trang
PrimeReact quay về `offSet=0` khi đổi số dòng. antd thì giữ trang hiện tại, nên phải dùng `pageToOffset` để giữ hành vi cũ.
Khi xoá hết dòng của trang cuối, PrimeReact tự lùi trang còn antd thì không gọi lại API, nên dùng `clampOffset`.

## Lỗi có sẵn, phát hiện khi kiểm tra
- [x] `Voucher` xoá sai bản ghi (xác nhận lần đầu không làm gì, lần sau xoá bản ghi chọn trước đó). **Đã sửa**
- Đã thử xoá ở `NewsAdmin`, `Watch`, `banner`, `Order`, `Category` (danh mục cha): đúng bản ghi. Xoá danh mục con cũng đúng (thử ở GĐ 4)
- [x] Tìm kiếm hoặc lọc khi đang ở trang sau vẫn giữ `offSet` cũ (`Order`, `NewsAdmin`, `Watch`, `advise`). **Đã sửa**, kể cả khi đổi loại sản phẩm ở `Watch`

## Phân trang `banner` (đang tắt)
Logic đã viết bằng `Pagination` của antd nhưng để trong comment. Bật bằng cách bỏ comment mọi đoạn có chữ "PHÂN TRANG" trong `banner.tsx`. Trước khi bật, xác nhận API `GetSlideList` nhận `offSet`, `pageSize` và trả về `recordsTotal`.

## Hiển thị bảng
- [x] Cả 12 bảng cuộn ngang khi rộng, tiêu đề một dòng, nội dung chữ tối đa 2 dòng (thử với chuỗi dài, API giả)
