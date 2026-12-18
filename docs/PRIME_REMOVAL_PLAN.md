# Kế hoạch gỡ PrimeReact và PrimeIcons, chuyển sang Ant Design

Lập ngày 08/12/2026. Trạng thái: **xong giai đoạn 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 (còn bước chạy npm uninstall và thử với backend thật)** (09/12/2026).

## 1. Mục tiêu và phạm vi

| Thư viện | Xử lý |
|---|---|
| `primereact` (component và theme) | Gỡ hoàn toàn, thay bằng `antd` v5 |
| `primeicons` | Gỡ, thay bằng `@ant-design/icons` |
| `primeflex` | **Giữ nguyên** (antd không có utility CSS thay thế) |

Yêu cầu chính: giao diện và thao tác **giống cũ nhất có thể**. Bố cục, màu, font, kích thước và luồng thao tác giữ nguyên. Hiệu ứng bên trong ô nhập, danh sách chọn, lịch, popup sẽ theo kiểu antd, không giống từng pixel.

Ngoài phạm vi: chuyển sang Vite, lazy loading, đổi API backend, thiết kế lại giao diện.

Khối lượng: khoảng 35 file, 21 loại component (khoảng 224 chỗ), 79 lời gọi thông báo, 55 icon, khoảng 180 lượt CSS `.p-*`.

## 2. Nguyên tắc

1. **Dữ liệu gửi API không đổi.** Component mới trả giá trị khác kiểu (ngày, số, danh sách chọn) thì chuyển đổi ngay tại component. State và payload giữ nguyên.
2. **Làm theo màn hình.** Màn hình nào đã làm thì xong hẳn, không để một màn hình nửa Prime nửa antd (trừ icon trang trí, làm ở giai đoạn 8).
3. **Theme PrimeReact gỡ cuối cùng**, để phần chưa chuyển vẫn hiển thị đúng.
4. **Dừng sau mỗi giai đoạn** để duyệt. Không tự commit; người dùng tự commit sau khi xong toàn bộ.
5. Mỗi giai đoạn đều phải qua các bước kiểm tra ở mục 5.

## 3. Các giai đoạn

### Giai đoạn 0: Chuẩn bị
- Đợt bảng/phân trang đã commit (`8a1c43b`), nên đợt này tách riêng và quay lại được.
- Chụp ảnh mốc: mọi route, sáng và tối (trang bán hàng), desktop và di động, kèm trạng thái mở popup, dropdown, lịch, hộp xác nhận, thông báo.
- Ghi lại dữ liệu các request lưu/xóa hiện tại (dùng API giả lập) để đối chiếu sau.

**Kết quả giai đoạn 0 (đã xong)**, lưu ở `D:PersonalTaoOne_baseline` (ngoài dự án):

- Mốc: kiểm tra kiểu 98 file không lỗi, lint và build đạt; JS 944,15 kB, CSS 74,34 kB (gzip).
- `before/`: ảnh 33 route (desktop, di động; trang bán hàng thêm giao diện tối) và các trạng thái mở popup, lịch, thông báo.
- `before/requests.json`: dữ liệu giao diện gửi đi của 42 kịch bản thao tác.
- `tools/capture.js <build> <outDir> [shots|flows]`: chạy lại sau mỗi giai đoạn. Bản build phải trỏ API về `http://127.0.0.1:5599/api`, địa giới về `http://127.0.0.1:5599/vn`.
- Không chụp được: nội dung thư viện ảnh (Firebase) và trình soạn TinyMCE, vì chạy không có mạng ngoài.

### Giai đoạn 1: Nền tảng (chưa đổi giao diện)
- Khai báo `@ant-design/icons` và `dayjs` trong `package.json`.
- Bọc `<App>` của antd (đặt tên `AntApp` để khỏi trùng) bên trong các `ConfigProvider`.
- Tạo `shared/ui/useToast` và `shared/ui/useConfirm`, nhận cùng tham số như hiện nay (`severity`, `summary`, `detail`, `life`) để việc thay ở các màn hình đơn giản và ít sai.
- Mở rộng `app/theme.ts` cho khớp theme `lara-light-cyan`: bo góc 6px, chiều cao ô nhập và nút, màu thành công/cảnh báo/lỗi, token giao diện tối.

### Giai đoạn 2: Thông báo và hộp xác nhận
- `Toast` (21 file) chuyển sang `useToast`. `ConfirmDialog`/`confirmDialog` (11 file) chuyển sang `useConfirm`.
- Giữ vị trí, thời gian hiện, màu, nhãn nút. Chuyển CSS thông báo trên di động (`index.css`) sang class của antd.
- Kiểm tra: mỗi thao tác xóa vẫn xóa đúng bản ghi.

### Giai đoạn 3: Màn hình admin đơn giản
File: `ImportHistory`, `SaleRecordList`, `ProductCommentAdmin`, `advise`, `NewsAdmin`, `Voucher`, `Order`.
- `Button`, `Input`, `Select`, `Checkbox`, `Switch`, `Rate`, `Tag`, `Breadcrumb`, `Popover` (bộ lọc).
- Làm `ImportHistory` trước làm mẫu, **duyệt mẫu rồi mới làm tiếp**.
- Chú ý: lựa chọn "Tất cả" mang giá trị `null`; checkbox ở Tư vấn chỉ đổi khi bấm đúp.

**Kết quả giai đoạn 3 (đã xong)**:

- Thành phần dùng chung mới trong `shared/ui`: `AppBreadcrumb`, `SearchBox`, `FilterPopover`, `RowActionMenu`. Giai đoạn 4 dùng lại.
- CSS đầu trang bản antd nằm trong `_antd.scss`; bản Prime trong `_prime-shared.scss` còn giữ cho `Watch`, `banner`, `Category`.
- Dữ liệu gửi đi của 19 kịch bản thao tác trùng với mốc, không có lỗi JavaScript.
- Khác nhẹ so với trước: icon bộ lọc, bút sửa, ba chấm, mũi tên danh sách chọn theo nét của antd; danh sách trạng thái ở Đơn hàng hiện đủ mà không cần cuộn.

### Giai đoạn 4: Form admin phức tạp
Thứ tự: `ImagePickerDialog` (dùng chung) → `Watch`, `banner`, `Category` → `NewsDetail`, `WatchDetail` → `VoucherDetail` → `Import`, `Dashboard`.

| Thay đổi | Điểm phải giữ |
|---|---|
| `Dialog` → `Modal`, `Sidebar` → `Drawer` | Độ rộng, vị trí, cách đóng |
| `MultiSelect`, `Chips` → `Select` (`multiple`, `tags`) | Hiện dạng chip, thứ tự giá trị |
| `Calendar` → `DatePicker`, `RangePicker` | Định dạng tiếng Việt, ngày nhỏ nhất/lớn nhất, **không lệch ngày khi gửi API** |
| `keyfilter="int"` (7 ô) | Chỉ gõ được số nguyên, giá trị lưu cùng kiểu như cũ |
| `FileUpload` → `Upload.Dragger` | Kéo thả, giới hạn 10 MB, chỉ nhận `.xlsx .xls .csv`, không tự upload |
| `TabView` → `Tabs` | Nội dung tab (kể cả trình soạn TinyMCE) không mất khi chuyển tab |

**Kết quả giai đoạn 4 (đã xong)**:

- Thành phần dùng chung mới: `shared/ui/AdminDrawer`, `shared/ui/MultiSelect` (có "Chọn tất cả"), `shared/utils/intKeyFilter`, `shared/utils/options`.
- Toàn bộ màn admin (trừ menu) và hộp chọn ảnh không còn dùng PrimeReact.
- Dữ liệu gửi đi của 72 kịch bản thao tác trùng với mốc, không có lỗi JavaScript.
- Hai luật CSS toàn cục `.p-dropdown`, `.p-inputtext` trong `WatchDetail.scss` còn giữ vì trang bán hàng đang hưởng; gỡ ở giai đoạn 9.
- Khác so với trước:
  - Lịch chọn khoảng ngày hiện hai tháng cạnh nhau; tên tháng ghi "Th 12".
  - Ô phiên bản ở Phân loại (chọn kiểu tag): không nhận hai giá trị trùng nhau, chữ đang gõ dở được thêm khi rời ô.
  - Danh sách chọn nhiều bỏ nút X đóng ở đầu danh sách.
  - File quá 10 MB báo bằng thông báo nổi thay vì dòng chữ trong khung.
  - Chuyển tab ở chi tiết sản phẩm không dựng lại trình soạn thảo; màn hình hẹp có nút "..." cho tab bị khuất.
- Chưa kiểm tra được: thư viện ảnh Firebase và trình soạn TinyMCE.

### Giai đoạn 5: Menu admin
- `AdminHeader`: `Menubar` → `Menu` ngang, giữ menu con và **nút ☰ trên màn hình nhỏ** (ghép thêm `Drawer`).
- Đổi sang chuyển trang trong ứng dụng, không tải lại cả trang như hiện nay (đã chốt).

**Kết quả giai đoạn 5 (đã xong)**:
- `AdminHeader` dùng antd `Menu` với `<Link>`; chuyển trang trong ứng dụng, không tải lại.
- Màn hình tối đa 960px: nút ☰ mở bảng xổ (`Popover` + `Menu` dọc) thay cho Drawer, để giống giao diện cũ.
- `AdminLayout` bọc `Outlet` theo `location.key`: mỗi lần chuyển trang, màn hình được dựng lại, bộ lọc và ô tìm kiếm về mặc định như khi tải lại trang.
- 77 kịch bản: dữ liệu gửi đi giống bản cũ (khác duy nhất ở kịch bản kiểm tra không tải lại, đúng chủ đích), không có lỗi JS.

### Giai đoạn 6: Trang bán hàng, phần đơn giản
File: `Login`, `ChangePassword`, `AddressBook`, `LeadForm`, `ProductCommentSection`, `ThankYou`, `Cart`, `UserNewsDetail`.
- Giữ màu thương hiệu, giao diện tối, bố cục di động.
- `AddressBook`: popup hiện kéo thả được, `Modal` của antd không có sẵn. Đã chốt: bỏ kéo thả.

**Kết quả giai đoạn 6 (đã xong, 09/12/2026)**:

- Đã chuyển: `ChangePassword`, `AddressBook`, `LeadForm`, `ProductCommentSection`, `ThankYou`, `Cart`, `UserNewsDetail` (gồm cả icon trong các file này). `Login` không còn dùng PrimeReact từ trước.
- Thành phần mới: `core/theme/CyanTheme` (màu xanh lơ cho ô nhập như cũ), class `shop-btn`, `shop-textarea` trong `_antd.scss`.
- 89 kịch bản: dữ liệu gửi đi giống bản cũ (khác duy nhất kịch bản menu không tải lại), không có lỗi JavaScript.
- Khác so với trước: popup sổ địa chỉ không kéo thả được, không tự đặt tiêu điểm vào nút đóng; mũi tên ô chọn và một số icon theo nét antd; ở giao diện tối, viền ô đang chọn màu xanh lá.
- Còn 5 file dùng PrimeReact: `UserHeader`, `AllCategory`, `UserSearch`, `ProductDetail`, `payment` (giai đoạn 7). `.p-inputtextarea` trong `payment.scss` giữ đến lúc đó.

### Giai đoạn 7: Trang bán hàng, phần quan trọng
File: `AllCategory`, `UserSearch`, `ProductDetail`, `UserHeader` (giỏ hàng, tìm kiếm), `payment`.
- `OverlayPanel` → `Popover` tự quản lý đóng mở: bấm ra ngoài thì đóng, chọn xong thì đóng, giỏ hàng chỉ bật trên desktop như cũ.
- `payment` làm cuối cùng và kiểm tra kỹ nhất: chọn tỉnh/huyện/xã, voucher, tính tiền, đặt hàng. Dữ liệu đơn hàng gửi đi phải trùng khớp trước và sau.

**Kết quả giai đoạn 7 (09/12/2026):** AllCategory, UserSearch (SortPopover mới), ProductDetail (AppBreadcrumb, antd Tabs, vuốt ngang tab trên di động), UserHeader (Popover giỏ hàng, icon antd 18px) và payment (Input/TextArea/Select antd, CyanTheme) đã chuyển. Typecheck/lint/build đạt; các kịch bản so với bản gốc đều trùng request, chỉ khác menu-khong-tai-lai (đã chấp nhận).

### Giai đoạn 8: Icon
- Thay mọi `pi pi-*` còn lại bằng `@ant-design/icons`, gồm cả `StarRating`, `PromoAppleWatch4`, `AccountLayout`, `AccountOverview`, `PurchaseHistory`, `Dashboard`.
- Sửa CSS đang trỏ vào `.pi-*` (`cart.scss`, `ThankYou.scss`, `_prime-dark-overrides.scss`).
- Giữ kích thước và màu. Lập bảng đối chiếu icon cũ/mới để duyệt, vì một số chỉ gần giống.

**Kết quả giai đoạn 8 (09/12/2026):** không còn `pi pi-*` trong code; chỉ còn CSS chết ở `_prime-dark-overrides.scss` (dọn ở giai đoạn 9). Bảng đối chiếu icon (cũ → mới):

| Cũ (primeicons) | Mới (@ant-design/icons) | Nơi dùng |
|---|---|---|
| pi-star-fill / pi-star | StarFilled / StarOutlined | StarRating |
| pi-lock, pi-shopping-bag, pi-map-marker | LockOutlined, ShoppingOutlined, EnvironmentOutlined | menu tài khoản |
| pi-user, pi-sign-out, pi-id-card | UserOutlined, LogoutOutlined, IdcardOutlined | tài khoản |
| pi-money-bill, pi-wifi, pi-thumbs-down-fill | DollarOutlined, WifiOutlined, DislikeFilled | Promo: nỗi lo |
| pi-stop, pi-heart-fill, pi-bolt, pi-verified | BorderOutlined, HeartFilled, ThunderboltFilled, SafetyCertificateOutlined | Promo: lợi ích |
| pi-check, pi-search, pi-wrench, pi-compass | CheckOutlined, SearchOutlined, ToolOutlined, CompassOutlined | Promo: cam kết |
| pi-search, pi-shield, pi-globe | SearchOutlined, SafetyOutlined, GlobalOutlined | Promo: chính sách |

Gần giống nhưng không trùng nét: pi-money-bill (tờ tiền) → DollarOutlined (đồng xu), pi-stop (khối đặc) → BorderOutlined (khung rỗng), pi-verified → SafetyCertificateOutlined (khiên), pi-sign-out → LogoutOutlined.

### Giai đoạn 9: Gỡ thư viện và dọn dẹp
- Bỏ import theme và `primeicons.css` trong `index.tsx`; gỡ hai gói khỏi `package.json`.
- Bù những gì theme đang cung cấp, **build không báo lỗi nếu thiếu**:
  - Biến `--primary-color`, `--text-color`, `--surface-card`, `--surface-border`, `--font-family`.
  - Biến primeflex cần: `--red-500` (#ff3d32), `--border-radius` (6px). Rà lại toàn bộ class đang dùng.
  - Font "Inter var": chép file font vào dự án.
- Xóa hoặc chuyển CSS `.p-*` (kể cả `_prime-shared.scss`, `_prime-dark-overrides.scss`).
- Thêm luật ESLint cấm import `primereact`, `primeicons`. Cập nhật `README.md`.

**Kết quả giai đoạn 9 (09/12/2026):** bỏ import theme và primeicons trong `index.tsx`. Phần theme cung cấp được chép sang `shared/styles/_theme-vars.scss` (toàn bộ biến :root và font Inter, file font ở `shared/styles/fonts/`) và `* { box-sizing: border-box }` sang `_base.scss` (thiếu cái này bố cục trang chi tiết sản phẩm vỡ; đã phát hiện nhờ so ảnh). Xóa `_prime-shared`, `_prime-dark-overrides`, `_customer-dark`; các luật không thuộc Prime chuyển sang `_layout.scss`. Xóa CSS `.p-*` còn sót ở WatchDetail, ProductItem, payment. ESLint cấm import `primereact`, `primeicons`. README đã cập nhật. CSS build nhỏ đi 20.7 kB. Việc còn lại: người dùng chạy `npm uninstall primereact primeicons`.

### Giai đoạn 10: Kiểm tra tổng
- So ảnh toàn bộ với mốc ở giai đoạn 0, đo lại dung lượng bundle.
- Người dùng chạy thử với backend thật theo checklist (đăng nhập, thêm/sửa/xóa từng màn admin, import file, đặt hàng, voucher, di động, giao diện tối).

**Kết quả giai đoạn 10 (09/12/2026):** build thành công khi tạm ẩn primereact và primeicons khỏi node_modules (không còn phụ thuộc). 99 kịch bản so với bản gốc: request giống hệt, không lỗi JS; chỉ khác menu-khong-tai-lai (menu admin chuyển trang trong ứng dụng) và chitiet-tab-mobile (bản cũ có thêm một tab rỗng). JS 3.14 MB → 3.03 MB (gzip 927 kB), CSS 636 KB → 457 KB. Còn lại: người dùng chạy npm uninstall và thử với backend thật.

## 4. Rủi ro chính

| Rủi ro | Mức | Cách kiểm soát |
|---|---|---|
| Sai luồng đặt hàng, voucher | Cao | Đối chiếu request trước/sau, làm cuối, thử backend thật |
| Lệch ngày hiệu lực voucher | Cao | Giữ state kiểu `Date`, thử đầu/cuối ngày và sửa voucher cũ |
| Mất màu, font, bo góc sau khi gỡ theme | Trung bình | Danh sách biến ở giai đoạn 9, so ảnh |
| Giao diện tối, di động bị lệch | Trung bình | Chụp mốc đủ các chế độ |
| Chỉ thử với API giả lập | Trung bình | Bắt buộc thử backend thật trước khi phát hành |

## 5. Kiểm tra sau mỗi giai đoạn
1. Kiểm tra kiểu, `npm run lint`, `npm run build` đều đạt.
2. Mở mọi route, không phát sinh lỗi JavaScript mới.
3. So ảnh với mốc cho các màn hình vừa sửa.
4. Thử thao tác với API giả lập, đối chiếu dữ liệu gửi đi.
5. Báo cáo những điểm khác so với giao diện cũ.

## 6. Quyết định đã chốt (08/12/2026)

- Menu admin: đổi sang chuyển trang trong ứng dụng, không tải lại cả trang (giai đoạn 5).
- Popup sổ địa chỉ: bỏ khả năng kéo thả (giai đoạn 6).
- Màn Import: bỏ 3 nút "Chọn file", "Upload", "Cancel" trong khung chọn file; giữ vùng kéo thả (bấm để chọn) cùng nút "Hủy" và "Import" (giai đoạn 4).
- Làm trực tiếp trên nhánh `monolith`.
- Không tự commit. Người dùng tự commit khi xong toàn bộ đầu việc.
- Tạm bỏ qua hai lỗi có sẵn: chữ "Xin chào" đè lên menu "Import" ở 1366px và lỗi console ở màn Phân loại.
- Thông báo vẫn hiện khi chuyển trang sau lúc lưu (khác trước: biến mất ngay).
- Nút đồng ý của hộp xác nhận ở trang bán hàng dùng màu xanh lá thương hiệu (trước là xanh lơ).
