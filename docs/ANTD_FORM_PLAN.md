# Kế hoạch chuyển toàn bộ form sang Form của Ant Design

Lập ngày 10/12/2026. Trạng thái: **xong giai đoạn 0 đến 7 (hoàn tất, chờ bạn thử với backend thật)** (11/12/2026).
Nối tiếp `docs/PRIME_REMOVAL_PLAN.md` (đã xong). Làm trên nhánh `monolith`, không tự commit, dừng sau mỗi giai đoạn để duyệt.

## 1. Quyết định đã chốt (10/12/2026)

1. Báo lỗi **giữ như hiện tại**: form đang dùng toast thì vẫn toast, form đang hiện lỗi dưới ô thì vẫn hiện dưới ô (dùng lỗi của antd).
2. **Chỉ chuyển nguyên các luật kiểm tra đang có**. Không thêm luật mới cho form admin, không thêm luật nghiệp vụ cho voucher.
3. Chuyển **tất cả** các form trong mục 2 sang `Form` của antd.
4. **Sửa luôn các lỗi** tìm thấy khi rà (mục 4) trong lúc chuyển.

Bộ lọc admin (`FilterPopover`, Dashboard) không phải form nhập liệu nên **không đụng tới**, trừ khi bạn yêu cầu.

## 2. Danh sách form và cách chuyển

| # | Form | File | Báo lỗi | Luật hiện có (giữ nguyên) |
|---|---|---|---|---|
| 1 | Đăng nhập | `account/storefront/Login.tsx` | toast | bắt buộc tài khoản, mật khẩu |
| 2 | Đăng ký | `Login.tsx` | toast | bắt buộc; mật khẩu ≥ 6 ký tự; nhập lại khớp |
| 3 | Đổi mật khẩu | `ChangePassword.tsx` | toast | bắt buộc; mật khẩu mới ≥ 6; nhập lại khớp |
| 4 | Sổ địa chỉ (popup) | `AddressBook.tsx` | toast | họ tên, SĐT, địa chỉ không trống (1 toast chung) |
| 5 | Thanh toán | `sales/storefront/payment.tsx` | dưới ô | họ tên, SĐT, tỉnh, huyện, xã, địa chỉ bắt buộc |
| 6 | Đăng ký ưu đãi | `marketing/storefront/LeadForm.tsx` | dưới ô | họ tên, SĐT bắt buộc; SĐT đúng `isValidPhone` |
| 7 | Đánh giá sản phẩm | `reviews/storefront/ProductCommentSection.tsx` | dưới ô | họ tên, SĐT (+ định dạng), nội dung, số sao 1–5 |
| 8 | Mã voucher ở giỏ hàng | `sales/storefront/Cart.tsx` | theo `VoucherContext` | giữ nguyên, Enter để áp dụng |
| 9 | Sản phẩm | `catalog/admin/WatchDetail.tsx` | không có | không có |
| 10 | Phân loại (drawer) | `catalog/admin/Category.tsx` | không có | không có |
| 11 | Loại chi tiết (drawer) | `Category.tsx` | không có | không có |
| 12 | Banner (drawer) | `catalog/admin/banner.tsx` | không có | không có |
| 13 | Tin tức | `news/admin/NewsDetail.tsx` | không có | không có |
| 14 | Voucher | `sales/admin/VoucherDetail.tsx` | toast | code và tên không trống; phải chọn khoảng ngày |
| 15 | Import | `reporting/admin/Import.tsx` | toast | phải có file; loại file, dung lượng |

### Cách giữ đúng kiểu báo lỗi
- **Form báo dưới ô (5, 6, 7):** dùng `Form.Item` với `rules`. Chữ lỗi giữ đúng như cũ, kể cả tiền tố "(*) ". Lỗi tự biến mất khi người dùng sửa (đúng như hiện tại), nhưng của form thanh toán trước đây không tự xóa, nay có xóa; đây là khác biệt nhỏ, có lợi.
- **Form báo toast (1, 2, 3, 4, 14, 15):** vẫn khai báo `rules` để dùng cơ chế kiểm tra của antd, nhưng ẩn chữ lỗi dưới ô (class `form-toast-errors` ẩn `.ant-form-item-explain`), viền ô vẫn đỏ. `onFinishFailed` hiện **đúng câu toast cũ**. Riêng form 4 vẫn gộp thành một toast "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ". Form 14 giữ hai toast riêng như cũ.
- Ô trống ở Đăng nhập, Đăng ký, Đổi mật khẩu trước đây do **bong bóng của trình duyệt** báo ("Please fill out this field"). Bong bóng đó mất, thay bằng toast. Đây là thay đổi duy nhất mà bạn sẽ thấy ở ba form này.

## 3. Thành phần dùng chung (giai đoạn 1)

Đặt ở `src/shared/ui/form/` và `src/shared/utils/`:
- `RichTextField`: bọc TinyMCE thành ô có `value`/`onChange` để dùng trong `Form.Item` (form 9, 13).
- Chuẩn hóa: Checkbox ↔ 1/0 (`valuePropName` + `getValueFromEvent`), ô số tiền (chuỗi chỉ gồm số, hiển thị dấu nghìn như hiện tại, giá trị là `number`), ngày dayjs ↔ Date cho `RangePicker`.
- `validators.ts`: tách các luật đang rải rác (bắt buộc sau `trim`, SĐT bằng `isValidPhone`, mật khẩu ≥ 6, khớp nhau) thành `rules` dùng lại.
- `useToastForm`: hàm trả về `onFinishFailed` hiện toast (mục 2) để tránh lặp.
- CSS: `Form.Item` mặc định có khoảng cách và kiểu lỗi riêng; chỉnh để bố cục (lưới primeflex, nhãn) giữ như cũ. Thêm class `form-toast-errors`.
- `MultiSelect` (shared) đã có `value`/`onChange` nên dùng được trong `Form.Item` ngay.

Quy ước cho mọi form: `layout="vertical"`, `requiredMark={false}` (dấu `*` đang nằm trong nhãn chữ), `autoComplete` đúng chỗ, `preserve={false}` và `destroyOnHidden` cho form trong drawer/popup để mở lại là sạch.

## 4. Lỗi sẽ sửa cùng lúc

| # | Lỗi | Cách sửa |
|---|---|---|
| a | `WatchDetail`, `Category`, `banner`, `NewsDetail` làm `const data = formData; delete data.xxx` nên làm hỏng state (ví dụ mất `category_code` ngay khi bấm Lưu, lưu lỗi thì Select "Loại" trống) | Tạo bản sao khi gửi (`{ ...values }`), không đụng state. Payload gửi đi **giữ nguyên** như cũ |
| b | `Category` (lưu loại) và `NewsDetail` lưu lỗi nhưng không báo (`catch` rỗng / `console.log`) | Hiện toast lỗi cùng kiểu và chữ với các màn khác ("Không thành công !" kèm `message` của backend nếu có) |
| c | `Category`/`banner`/`WatchDetail` khi `status` không phải success thì im lặng | Hiện toast lỗi như (b) |
| d | `payment.tsx`: `setShowThankYou(true)` nằm ngoài `if (status === "success")`, nên backend trả 200 mà không success thì khách vẫn thấy trang cảm ơn | Chỉ hiện trang cảm ơn khi `status === "success"`, ngược lại toast lỗi và giữ khách ở form. Người dùng đã xác nhận (10/12/2026): đặt hàng thành công thì `status` luôn là `"success"`, nên điều kiện này an toàn |

Tỉnh/huyện/xã tiếp tục gửi lên bằng **tên chữ** (`tp`, `qh`, `px`) như hiện tại; trong form giữ cả mã số để nối tầng Select.

## 5. Các giai đoạn (dừng sau mỗi giai đoạn để duyệt)

### Giai đoạn 0: Mốc đối chiếu
- Thêm kịch bản cho các trường hợp lỗi chưa có: Đăng nhập/Đăng ký/Đổi mật khẩu sai luật, Địa chỉ thiếu trường, Voucher thiếu code/ngày, LeadForm/Đánh giá sai SĐT, Import thiếu file.
- Chụp mốc ảnh và request từ **code hiện tại** (đã là bản antd, chưa đổi form). So sau mỗi giai đoạn.

**Kết quả giai đoạn 0 (10/12/2026):** không sửa code dự án, chỉ thêm công cụ ngoài dự án (`D:\Personal\TaoOne_baseline`):
- Thêm 37 kịch bản `f-*` vào `tools/capture.js` (đăng nhập/đăng ký/đổi mật khẩu sai luật, địa chỉ thiếu trường, voucher thiếu code/tên/ngày, import thiếu file, lưu form admin để trống, lỗi kiểm tra dưới ô, thử Enter...). Mỗi kịch bản ghi cả request gửi đi lẫn chữ của thông báo (`TOAST`) và trạng thái giao diện (`VALUE`).
- Thêm cờ `failPost` cho máy chủ giả: khi bật, mọi lệnh POST trả `status: "error"`, để thử đường lỗi khi lưu.
- Mốc đối chiếu: `form-base/requests.json` gồm 136 kịch bản (99 cũ + 37 mới), chạy trên code hiện tại. Mốc ảnh các trang là thư mục `s9`. So sánh bằng `node tools/cmpform.js <thưMụcKếtQuả>`. Kịch bản chạy lặp lại cho kết quả giống nhau.
- Mốc xác nhận các lỗi cần sửa: lưu sản phẩm/phân loại/banner/tin tức lỗi thì không hiện thông báo (riêng tin tức có); đặt hàng lỗi vẫn hiện trang cảm ơn (cả mua ngay lẫn giỏ hàng); các luật hiện có (địa chỉ, voucher, đăng ký, đổi mật khẩu, thanh toán, ưu đãi, đánh giá) cho chữ thông báo như bảng ở mục 2.
- Ghi chú khi chuyển: kịch bản dùng các bộ chọn `input[name=...]`, `#register-username`... nên khi viết form mới phải đặt `name`/`id` tương ứng cho ô nhập.
- Phát hiện thêm: `LeadForm` không kiểm tra `status` của `postAdvise` nên báo "Đã ghi nhận" cả khi backend trả lỗi. Cùng loại lỗi 4d, sẽ sửa cùng giai đoạn 2 nếu bạn đồng ý.

### Giai đoạn 1: Hạ tầng dùng chung (mục 3)
Chưa đổi màn hình nào. Kiểm tra typecheck, lint, build.

**Kết quả giai đoạn 1 (11/12/2026):** chưa màn hình nào đổi, chỉ thêm thành phần dùng chung; typecheck 116 file không lỗi, lint đạt. Đã kiểm tra hành vi bằng một trang thử tạm (đã xóa) chạy trong trình duyệt ẩn.
- `shared/ui/form/AppForm.tsx`: `Form` chuẩn (nhãn trên ô, không dấu * tự động, không tự cuộn); `toastErrors` bật chế độ báo lỗi bằng toast (ẩn chữ lỗi dưới ô, giữ viền đỏ).
- `shared/ui/form/useToastOnFailed.ts`: `onFinishFailed` hiện toast; mặc định lỗi đầu tiên theo thứ tự ô, có thể đổi `severity`, `summary`, `life`, `detail`.
- `shared/ui/form/IntegerInput.tsx`: ô số nguyên (`thousands` hiện dấu chấm nghìn; `valueType` "string" giữ kiểu chuỗi như form cũ, "number" trả số hoặc null). Sửa lỗi cũ: gõ thêm vào số đã có dấu chấm (1.000.000) không còn sinh chuỗi sai kiểu "1.000.0001".
- `shared/ui/form/DateRangeField.tsx`: khoảng ngày, giá trị là hai `Date` đầu ngày như cũ.
- `shared/ui/form/RichTextField.tsx`: TinyMCE dùng trong `Form.Item`. **Chưa thử được trong môi trường giả lập** vì TinyMCE tải từ mạng; sẽ đối chiếu bằng code và nhờ bạn thử với TinyMCE thật.
- `shared/utils/formRules.ts`: `phoneRule`, `minLengthRule`, `sameAsRule`, `flagField` (Checkbox 1/0). Bắt buộc nhập dùng luật có sẵn của antd.
- `shared/styles/_form.scss`: khung chung (bỏ khoảng cách mặc định của `Form.Item`, ẩn chữ lỗi ở chế độ toast).
- Thay đổi so với kế hoạch: **không làm `ImageField`**. `shared` không được import `core` (nơi có `ImagePickerDialog`), và payload ảnh hiện dựa vào các state riêng (`image`, `isChangeAvatar`, `imageUrl`). Ảnh sẽ giữ ngoài giá trị của form, ghép vào payload khi gửi. Nhờ vậy payload không đổi.
- Kết quả thử: toast hiện đúng lỗi đầu tiên, ô lỗi viền đỏ, chữ lỗi dưới ô ẩn ở chế độ toast; "nhập lại" kiểm tra khớp; Checkbox 1/0; ô tiền hiển thị 2.000.000 và trả chuỗi "2000000"; ô số trả số; khoảng ngày trả hai Date như cũ; lỗi dưới ô theo thứ tự ô, kiểm tra SĐT dừng ở lỗi đầu.

### Giai đoạn 2: Form đơn giản phía khách (1, 2, 3, 6, 7, 8)
- Đăng nhập/Đăng ký dùng `Input`, `Input.Password` của antd; sửa `Login.scss` cho khớp.
- Đổi mật khẩu bỏ nút ẩn/hiện tự làm, dùng nút của `Input.Password` (đổi vị trí và nét icon một chút).
- LeadForm, Đánh giá: `Form` + `Rate`.
- Ô voucher ở giỏ hàng: bọc `Form` để Enter hoạt động, giữ `VoucherContext`.

**Kết quả giai đoạn 2 (11/12/2026):** typecheck + lint sạch; 32 kịch bản so với `form-base` chỉ khác 4 chỗ có chủ đích: đăng nhập/đăng ký/đổi mật khẩu để trống giờ hiện toast (trước là bong bóng của trình duyệt) và Enter trong LeadForm giờ gửi form. Payload, toast, lỗi inline giữ nguyên. Kích thước/font đã khớp bản cũ (hàng Rate của form đánh giá lệch +9px, vốn có từ antd Rate). Chưa áp dụng sửa LeadForm kiểm tra `status` của `postAdvise` (chờ xác nhận).

### Giai đoạn 3: Sổ địa chỉ (4)
Popup có Select nối tầng. `onFinish` giữ đúng payload `postAddress`.

**Kết quả giai đoạn 3 (11/12/2026):** `AddressForm` tách thành component riêng trong Modal (mỗi lần mở là form mới), tỉnh/huyện/xã giữ mã trong form và gửi nhãn như cũ. 10 kịch bản địa chỉ khớp bản cũ 100% (payload, toast). Modal thấp hơn khoảng 4px so với bản cũ. Enter trong form giờ gửi form.

### Giai đoạn 4: Drawer admin (10, 11, 12)
Phân loại, loại chi tiết, banner. Sửa lỗi 4a, 4b, 4c.

**Kết quả giai đoạn 4 (11/12/2026):** Category (drawer + modal loại chi tiết) và Banner dùng `AppForm`; giá trị đầu lấy từ state, form dựng lại (đổi `key`) khi mở hoặc khi dữ liệu tải xong; payload = bản sao `{...record, ...values}` nên không còn `delete` trực tiếp trên state. Lưu thất bại (status khác success, hoặc exception ở Category) giờ hiện toast lỗi. Thêm class `form-inherit-text` trong `_form.scss` cho form admin (giữ cỡ chữ của trang). 13 kịch bản khớp bản cũ, chỉ 3 kịch bản `f-*-loi-luu` khác có chủ đích (có toast lỗi). Sửa thêm: `isChangeAvatar` được reset khi mở/thêm mới (trước đó ảnh chọn lần trước dính sang bản ghi sau).

### Giai đoạn 5: Trang admin (13, 9, 14, 15)
- Tin tức: `RichTextField` ×2, ảnh giữ ngoài giá trị form. Sửa 4a, 4b.
- Sản phẩm: Select nối tầng, MultiSelect phiên bản, ô giá, TinyMCE trong Tabs (đặt `forceRender` để giá trị của tab chưa mở không mất), ảnh phụ bằng `Form.List`. Sửa 4a, 4c.
- Voucher: Radio dùng `Radio.Group`, Checkbox lồng theo danh mục giữ state riêng nhưng nối vào form, `RangePicker`. Giữ hai toast.
- Import: `Form` cho tháng/năm, `Upload` giữ nguyên.

**Kết quả giai đoạn 5 (11/12/2026):** NewsDetail, WatchDetail, VoucherDetail, Import dùng `AppForm`. Form trang chi tiết dùng form instance ngoài + `form.getFieldsValue(true)` để lấy cả ô ở tab chưa mở / ô đang ẩn (nên không cần `forceRender` cho Tabs), payload = `{...record, ...values}` (bản sao). Ảnh chính và ảnh phụ giữ ngoài giá trị form (ảnh phụ là state `listImages`, không dùng `Form.List` vì chọn qua ImagePickerDialog). Phạm vi danh mục của voucher (MultiSelect + checkbox lồng) giữ state riêng. Import: `file` là một ô của form (`FilePicker`) với luật bắt buộc. 24 kịch bản: khác bản cũ có chủ đích 2 chỗ: `sp-gophim` (ô giá không còn sinh chuỗi sai kiểu 8.500.00012) và `f-sanpham-loi-luu` (có toast lỗi khi lưu thất bại). Đổi loại/loại chi tiết giờ xóa luôn phiên bản đã chọn trong dữ liệu gửi (trước đây UI trống nhưng vẫn gửi phiên bản cũ). Chưa kiểm tra được TinyMCE trong mock.

### Giai đoạn 6: Thanh toán (5), làm cuối
- Chọn địa chỉ đã lưu điền form bằng `setFieldsValue`; "Nhập địa chỉ mới" dùng `resetFields`.
- `onBlur` ô SĐT vẫn kiểm tra lại voucher.
- Hộp xác nhận trước khi đặt giữ nguyên.
- Sửa lỗi 4d.
- Kiểm tra kỹ nhất: dữ liệu đơn hàng gửi đi phải trùng khớp trước và sau.

**Kết quả giai đoạn 6 (11/12/2026):** `payment.tsx` dùng `AppForm`; lỗi vẫn hiện dưới ô với đúng chữ cũ. Tỉnh/huyện/xã lưu trong form là tên (nhãn), ô chọn dò mã trong danh sách để hiển thị (địa chỉ đã lưu không khớp danh sách vẫn giữ nguyên tên như cũ). Chọn địa chỉ đã lưu dùng `setFieldsValue`, "Nhập địa chỉ mới" dùng `resetFields` cho nhóm ô địa chỉ (Email, Ghi chú giữ nguyên). Blur ô SĐT vẫn kiểm tra lại voucher, hộp xác nhận voucher giữ nguyên, radio phương thức thanh toán vẫn là state riêng. 12 kịch bản: khác bản cũ có chủ đích 3 chỗ: `f-dathang-loi-mua-ngay`, `f-dathang-loi-gio-hang` (giờ có toast lỗi, KHÔNG hiện trang cảm ơn, giỏ hàng không bị xóa), `f-dathang-sua-loi` (lỗi tự mất khi sửa ô đó). Đổi tỉnh thì huyện/xã cũ bị xóa (trước đây giữ giá trị cũ nên có thể gửi tỉnh mới kèm huyện/xã cũ). Thêm `label { font-size: inherit }` cho `form-inherit-text`.

### Giai đoạn 7: Dọn và kiểm tra tổng
- Xóa state và hàm kiểm tra cũ không còn dùng, các class lỗi tự làm (`lead-form-error`, `.error`, `product-comment-error`...).
- Thêm một đoạn vào README về cách viết form mới.
- Chạy lại toàn bộ kịch bản, so ảnh và request với mốc ở giai đoạn 0.

**Kết quả giai đoạn 7 (11/12/2026):** đã xóa class lỗi tự làm (`.error`, `lead-form-error`, `product-comment-error`...) và state/hàm kiểm tra cũ; README có mục "Form". typecheck + lint sạch, build thành công. Chạy lại 136 kịch bản so với mốc giai đoạn 0: khác 12, tất cả có chủ đích — 3 toast thay bong bóng của trình duyệt (đăng nhập/đăng ký/đổi mật khẩu để trống), Enter gửi form tư vấn (`f-enter-gui-form`), 4 toast lỗi khi lưu admin thất bại, 2 lỗi đặt hàng không còn hiện trang cảm ơn, lỗi thanh toán tự mất khi sửa, ô giá không còn sinh chuỗi sai (`sp-gophim`). Chưa áp dụng: LeadForm kiểm tra `status` của `postAdvise` (chờ xác nhận).

## 6. Rủi ro và cách kiểm soát

| Rủi ro | Mức | Cách kiểm soát |
|---|---|---|
| Payload đặt hàng, lưu sản phẩm, voucher đổi so với cũ | Cao | Đối chiếu request từng kịch bản trước/sau; làm thanh toán cuối |
| `Form.Item` làm lệch khoảng cách, bố cục so với cũ | Trung bình | So ảnh sáng/tối/di động sau mỗi giai đoạn, chỉnh CSS |
| Giá trị TinyMCE hoặc ảnh phụ mất khi đổi tab | Trung bình | `forceRender`, kịch bản chuyển tab rồi lưu |
| Enter trong ô nhập nay gửi form (trước đây một số form không) | Thấp | Đây là hành vi đúng; ghi vào báo cáo |
| Chỉ thử với API giả lập, thư viện ảnh Firebase và TinyMCE thật không thử được | Trung bình | Bạn thử với backend thật theo checklist cuối |

## 7. Việc người dùng cần làm
- Duyệt kế hoạch này.
- Đã xác nhận: phản hồi đặt hàng thành công luôn có `status: "success"`.
- Sau cùng thử với backend thật: đăng nhập/đăng ký, đổi mật khẩu, thêm địa chỉ, đặt hàng (giỏ hàng và mua ngay, voucher, địa chỉ đã lưu), thêm/sửa từng màn admin, import file, chọn ảnh từ thư viện, TinyMCE.
- Không cần cài thêm gói nào.
