# TaoOne Frontend

## Kiến trúc: Modular Monolith

Một ứng dụng React duy nhất, chia thành các module có ranh giới rõ ràng.

```
src/
  app/        Providers, layouts, header; router/ khai báo route; pages/ ghép nhiều feature
  features/   Mỗi thư mục là một nghiệp vụ
    account/    Đăng nhập, đăng ký, sổ địa chỉ, đổi mật khẩu
    catalog/    Sản phẩm, danh mục, tìm kiếm, banner
    marketing/  Trang sự kiện, form tư vấn
    news/       Tin tức
    reporting/  Dashboard, import, doanh số
    reviews/    Bình luận và đánh giá
    sales/      Giỏ hàng, voucher, thanh toán, đơn hàng
  core/       Năng lực cấp ứng dụng: auth, http, routing, config, storage, theme...
  shared/     UI thuần, hàm tiện ích, style
```

Chiều phụ thuộc: `app` → `features` → `core` → `shared`.

### Nguyên tắc

1. Feature không phụ thuộc trực tiếp vào feature khác.
2. `shared` không chứa business logic của feature.
3. `core` chứa các capability dùng chung ở cấp ứng dụng.
4. UI component không phụ thuộc API nghiệp vụ.
5. Mỗi feature phát triển và kiểm thử tương đối độc lập.
6. Không tạo abstraction chỉ vì nghĩ rằng có thể cần trong tương lai.

Chiều phụ thuộc và ranh giới giữa các feature được ESLint kiểm tra (xem `.eslintrc.js`). Vi phạm sẽ làm `npm run lint` và `npm run build` thất bại.

### Bên trong một feature

```
features/<tên>/
  index.ts      Cổng công khai: app chỉ import từ đây
  api.ts        Lời gọi API của feature
  types.ts      Type của feature
  constants.ts  Hằng số riêng
  storefront/   Màn hình khách hàng
  admin/        Màn hình quản trị
  state/        State dùng chung trong feature (ví dụ giỏ hàng)
  assets/       Ảnh riêng
```

Chỉ tạo file hoặc thư mục khi thực sự có nội dung cho nó.

### Khi một màn hình cần thứ của feature khác

Không import trực tiếp. Màn hình khai báo thứ nó cần qua props, và một trang trong `src/app/pages/` truyền vào. Ví dụ: `src/app/pages/PaymentPage.tsx` đưa API sản phẩm và sổ địa chỉ cho màn hình thanh toán.

### Thư viện UI

Giao diện dùng Ant Design v5 và `@ant-design/icons`; PrimeReact và primeicons đã được gỡ (ESLint cấm import lại). Lớp tiện ích CSS vẫn là primeflex. Lịch sử chuyển đổi: `docs/PRIME_REMOVAL_PLAN.md`.

- Màu và cỡ chữ của antd khai báo ở `src/app/theme.ts`. Mã màu được chép từ `shared/styles/_tokens.scss`, đổi thì đổi cả hai nơi.
- Biến CSS `--primary-color`, `--surface-*`, `--text-color`... và font Inter nằm ở `shared/styles/_theme-vars.scss` (giữ lại từ theme cũ vì primeflex cần).
- Màn hình mới có bảng hoặc phân trang thì dùng `Table`, `Pagination` của antd.
- Thông báo dùng `useToast`, hộp xác nhận dùng `useConfirm` (`src/shared/ui/`).
- Backend dùng `offSet`, antd dùng số trang: quy đổi bằng `shared/utils/pagination.ts`.
  - `pageToOffset`: đổi số dòng mỗi trang thì quay về đầu danh sách.
  - `clampOffset`: gọi sau khi tải dữ liệu, để lùi về trang cuối khi trang đang xem không còn dòng nào.
- Tìm kiếm hoặc đổi bộ lọc phải đặt `offSet` về 0.
- Mọi `Table` đặt `scroll={{ x: "max-content" }}`: rộng quá thì cuộn ngang, tiêu đề cột không xuống dòng.
- Cột chữ dùng `render: clampText` (`shared/ui/clampText.tsx`): tối đa 2 dòng, dài hơn thì hiện "...". Quy tắc CSS ở `shared/styles/_antd.scss`.

### Form

Mọi form dùng `Form` của antd qua `AppForm` (`src/shared/ui/form/`). Kế hoạch và quyết định: `docs/ANTD_FORM_PLAN.md`.

- Báo lỗi dưới ô: `Form.Item` + `rules`, chữ lỗi viết trong `message`. Báo bằng toast: thêm `toastErrors` cho `AppForm` và `onFinishFailed={useToastOnFailed()}`.
- `validateOnSubmit`: chỉ kiểm tra khi bấm gửi, lỗi của ô tự mất khi sửa ô đó.
- Luật dùng chung ở `shared/utils/formRules.ts` (`phoneRule`, `minLengthRule`, `sameAsRule`, `flagField` cho checkbox 1/0). Bắt buộc nhập dùng `{ required: true, whitespace: true, message }`.
- Ô dùng chung: `IntegerInput` (số nguyên, có thể hiện dấu chấm nghìn), `DateRangeField`, `RichTextField` (TinyMCE).
- Nút gửi là `htmlType="submit"`, đừng gắn `onClick` để gửi; Enter trong ô nhập sẽ tự gửi form.
- Form trong Modal/Drawer (đóng là hủy nội dung) đặt trong component riêng hoặc đổi `key` để dựng lại. Form trang chi tiết dùng `Form.useForm` và đọc `form.getFieldsValue(true)` khi lưu để lấy cả ô đang ẩn (tab chưa mở).
- Gửi lên server một bản sao `{ ...bảnGhiGốc, ...giáTrịForm }`, không `delete` hay sửa trực tiếp state.
- Ảnh chọn từ thư viện giữ ngoài giá trị form (state riêng), ghép vào khi lưu.
- Form admin thêm `className="form-inherit-text"` để giữ cỡ chữ của trang.

### Kiểm tra trước khi commit

```
npm run lint
npm run build
```

Dự án hiện không có test tự động. Sau khi sửa code, hãy chạy thử bằng tay các luồng liên quan.

---

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
