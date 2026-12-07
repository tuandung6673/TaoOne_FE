import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosInstance from "../../core/http/api.interceptor";
import { CartProvider, VoucherProvider } from "../../features/sales";
import PaymentPage from "./PaymentPage";
import ProductDetailPage from "./ProductDetailPage";
import VoucherDetailPage from "./VoucherDetailPage";

// Các trang ghép được kiểm tra qua lớp HTTP giả, không cần backend.
jest.mock("../../core/http/api.interceptor", () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock("../../core/location/vietnam_unit.service", () => ({
    __esModule: true,
    default: { getCity: jest.fn(), getProvice: jest.fn(), getDistrict: jest.fn() },
}));

const get = axiosInstance.get as jest.Mock;

const product = {
    id: "p1", name: "Watch Mock", price: 9000000, salePrice: 8000000, size: "41mm,45mm",
    img: "mock.png", category_code: "watch", listImages: [], status: 1,
};

const responses: [string, unknown][] = [
    ["/ProductComment/GetByProduct", { data: { average_rating: 4.5, total_count: 2, comments: [] } }],
    ["/Product/GetProductDetail", { data: product }],
    ["/Product/GetRelate", { data: [] }],
    ["/Account/GetAddressList", { data: [{ id: "a1", receiver_name: "Nguoi Nhan", phone: "0911111111", tp: "HN", qh: "Q", px: "P", address: "So 1", is_default: true }] }],
    ["/Category/GetCategoryList", { data: { data: [{ id: "c1", code: "watch", name: "Danh muc mock" }] } }],
    ["/CategoryDetail/GetCategoryDetailList", { data: { data: [{ id: "d1", name: "Danh muc con mock" }] } }],
    ["/Voucher/GetVoucherById", { data: { id: "v1", code: "SALE10", name: "Voucher mock", discount_type: "percent", discount_value: 10, start_date: "2026-01-01", end_date: "2026-02-01", status: 1, apply_scope: "category", categories: [{ category_id: "c1", category_details: [] }] } }],
];

const renderAt = (url: string, path: string, page: ReactElement) =>
    render(
        <CartProvider>
            <VoucherProvider>
                <MemoryRouter initialEntries={[url]}>
                    <Routes>
                        <Route path={path} element={page} />
                    </Routes>
                </MemoryRouter>
            </VoucherProvider>
        </CartProvider>
    );

beforeEach(() => {
    localStorage.clear();
    window.scrollTo = jest.fn();
    get.mockImplementation(async (url: string) => ({
        data: responses.find(([part]) => url.includes(part))?.[1] ?? { data: [] },
    }));
});

test("chi tiết sản phẩm ghép đánh giá, form tư vấn và giỏ hàng", async () => {
    renderAt("/watch/p1", "/:categoryName/:itemId", <ProductDetailPage />);

    expect(await screen.findByText("(2 đánh giá)")).toBeInTheDocument();
    expect(await screen.findByText("Watch Mock")).toBeInTheDocument();
    expect(screen.getByText("Đánh giá (2)")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Họ tên của bạn")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Thêm giỏ hàng"));
    await waitFor(() =>
        expect(JSON.parse(localStorage.getItem("cart") || "[]")).toMatchObject([{ id: "p1", size: "41mm", quantity: 1 }])
    );
});

test("thanh toán nhận sản phẩm từ catalog và địa chỉ từ account", async () => {
    localStorage.setItem("token", "token-dai-hon-10");
    renderAt("/thanh-toan/p1?size=45mm", "/thanh-toan/:itemId", <PaymentPage />);

    expect(await screen.findByText("Watch Mock - 45mm")).toBeInTheDocument();
    expect(await screen.findByText(/Nguoi Nhan/)).toBeInTheDocument();
});

test("sửa voucher hiển thị danh mục lấy từ catalog", async () => {
    renderAt("/admin/voucher/v1", "/admin/voucher/:voucherId", <VoucherDetailPage />);

    expect(await screen.findByDisplayValue("SALE10")).toBeInTheDocument();
    expect(await screen.findByText("Danh muc con mock")).toBeInTheDocument();
});
