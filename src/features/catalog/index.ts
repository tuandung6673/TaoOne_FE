// Cổng công khai của feature: bên ngoài chỉ import từ đây.
export { default as Home } from "./storefront/Home";
export { default as AllCategory } from "./storefront/AllCategory";
export { default as ProductDetail } from "./storefront/ProductDetail";
export { default as UserSearch } from "./storefront/UserSearch";
export { default as Banner } from "./admin/banner";
export { default as Category } from "./admin/Category";
export { default as Watch } from "./admin/Watch";
export { default as WatchDetail } from "./admin/WatchDetail";
export { catalogApi } from "./api";
