import { act, renderHook, waitFor } from "@testing-library/react";
import { ReactNode } from "react";
import { salesApi } from "../api";
import { CartItem } from "../types";
import { CartProvider, useCart } from "./CartContext";
import { useVoucher, VoucherProvider } from "./VoucherContext";

jest.mock("../api", () => ({ salesApi: { checkApplyVoucher: jest.fn() } }));
const checkApplyVoucher = salesApi.checkApplyVoucher as jest.Mock;

const item: CartItem = { id: "p1", name: "Watch", price: 900, salePrice: 800, img: "", quantity: 1, size: "41mm" };

const wrapper = ({ children }: { children: ReactNode }) => (
    <CartProvider>
        <VoucherProvider>{children}</VoucherProvider>
    </CartProvider>
);
const renderStore = () => renderHook(() => ({ cart: useCart(), voucher: useVoucher() }), { wrapper });

beforeEach(() => localStorage.clear());

test("giỏ hàng gộp theo mã và phiên bản, tính đúng tổng", () => {
    const { result } = renderStore();
    act(() => result.current.cart.addToCart(item));
    act(() => result.current.cart.addToCart(item));
    act(() => result.current.cart.addToCart({ ...item, size: "45mm" }));

    expect(result.current.cart.cartItems).toHaveLength(2);
    expect(result.current.cart.getCartCount()).toBe(3);
    expect(result.current.cart.getCartTotal()).toBe(2400);
});

test("số lượng về 0 thì xoá đúng phiên bản", () => {
    const { result } = renderStore();
    act(() => result.current.cart.addToCart(item));
    act(() => result.current.cart.addToCart({ ...item, size: "45mm" }));
    act(() => result.current.cart.updateQuantity("p1", 0, "41mm"));

    expect(result.current.cart.cartItems.map((i) => i.size)).toEqual(["45mm"]);
});

test("giỏ hàng được khôi phục từ localStorage", () => {
    localStorage.setItem("cart", JSON.stringify([item]));
    const { result } = renderStore();
    expect(result.current.cart.cartItems).toEqual([item]);
});

test("mã hợp lệ được áp dụng và kiểm tra lại khi giỏ thay đổi", async () => {
    checkApplyVoucher.mockResolvedValue({ data: { valid: true, message: "ok", discount_amount: 100 } });
    const { result } = renderStore();
    act(() => result.current.cart.addToCart(item));
    await act(async () => {
        await result.current.voucher.applyVoucher(" SALE10 ");
    });

    expect(result.current.voucher.appliedCode).toBe("SALE10");
    expect(result.current.voucher.discountAmount).toBe(100);

    checkApplyVoucher.mockClear();
    await act(async () => result.current.cart.addToCart(item));
    await waitFor(() => expect(checkApplyVoucher).toHaveBeenCalledWith({
        code: "SALE10",
        phone: null,
        cart: [{ product_id: "p1", price: 800, quantity: 2 }],
    }));
});

test("mã không hợp lệ không được áp dụng", async () => {
    checkApplyVoucher.mockResolvedValue({ data: { valid: false, message: "Mã đã hết hạn", discount_amount: 0 } });
    const { result } = renderStore();
    await act(async () => {
        await result.current.voucher.applyVoucher("OLD");
    });

    expect(result.current.voucher.appliedCode).toBe("");
    expect(result.current.voucher.discountAmount).toBe(0);
    expect(result.current.voucher.error).toBe("Mã đã hết hạn");
});
