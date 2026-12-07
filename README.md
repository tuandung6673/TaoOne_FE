# TaoOne Frontend

## Kiến trúc: Modular Monolith

Một ứng dụng React duy nhất, chia thành các module có ranh giới rõ ràng.

```
src/
  app/        Router, providers, layouts, header; pages/ là nơi ghép nhiều feature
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

### Kiểm tra trước khi commit

```
npm run lint
CI=true npm test
npm run build
```

(Trên PowerShell: `$env:CI="true"; npm test`.)

Test đặt cạnh code mà nó kiểm tra. Chạy riêng một feature: `npm test -- features/sales`. `src/testing/` chứa các bản giả cho thư viện mà Jest không nạp được.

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
