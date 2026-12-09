import {
    ArrowLeftOutlined,
    CloseCircleOutlined,
    CloseOutlined,
    CreditCardOutlined,
    DeleteOutlined,
    MinusOutlined,
    PlusOutlined,
    ShoppingCartOutlined,
    ShoppingOutlined,
    TagOutlined,
    WarningOutlined,
} from "@ant-design/icons";
import { Button, Input } from "antd";
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../state/CartContext";
import { useVoucher } from "../state/VoucherContext";
import { formatNumber } from "../../../shared/utils/format";
import { useToast } from "../../../shared/ui/useToast";
import CyanTheme from "../../../core/theme/CyanTheme";
import "./cart.scss";

function Cart() {
    const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
    const { appliedCode, result: voucherResult, loading: voucherLoading, error: voucherError, discountAmount, applyVoucher, clearVoucher } = useVoucher();
    const [voucherInput, setVoucherInput] = useState("");
    const toast = useToast();
    const navigate = useNavigate();

    const ineligibleReasonByProductId = useMemo(() => {
        const map: Record<string, string> = {};
        voucherResult?.ineligible_products?.forEach((p) => {
            map[p.product_id] = p.reason;
        });
        return map;
    }, [voucherResult]);

    const finalTotal = Math.max(getCartTotal() - discountAmount, 0);

    const handleApplyVoucher = useCallback(async () => {
        await applyVoucher(voucherInput);
    }, [applyVoucher, voucherInput]);

    const handleRemoveVoucher = useCallback(() => {
        setVoucherInput("");
        clearVoucher();
    }, [clearVoucher]);

    const handleRemoveItem = useCallback((itemId: string, size?: string) => {
        removeFromCart(itemId, size);
        toast.show({
            severity: "info",
            summary: "Đã xóa",
            detail: "Sản phẩm đã được xóa khỏi giỏ hàng",
        });
    }, [removeFromCart, toast]);

    const handleCheckout = useCallback(() => {
        if (cartItems.length === 0) {
            toast.show({
                severity: "warn",
                summary: "Thông báo",
                detail: "Giỏ hàng trống!",
            });
            return;
        }

        // For now, navigate to payment with the first item
        // In a real app, you might want to create a multi-item checkout
        navigate("/thanh-toan-gio-hang");
    }, [cartItems.length, navigate, toast]);

    const handleClearCart = useCallback(() => {
        clearCart();
        toast.show({
            severity: "info",
            summary: "Đã xóa",
            detail: "Đã xóa tất cả sản phẩm khỏi giỏ hàng",
        });
    }, [clearCart, toast]);

    if (cartItems.length === 0) {
        return (
            <div className="cart_empty">
                <div className="empty_content">
                    <ShoppingOutlined />
                    <h2>Giỏ hàng trống</h2>
                    <p>Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá các sản phẩm tuyệt vời của chúng tôi!</p>
                    <Button
                        type="primary"
                        block
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate("/")}
                        className="shop-btn continue_shopping"
                    >
                        Tiếp tục mua sắm
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="cart_container">
            <div className="cart_header">
                <div className="cart_header_title">
                    <ShoppingCartOutlined />
                    Giỏ hàng của bạn
                </div>
                <div className="cart_header_actions">
                    <button
                        className="clear_btn"
                        onClick={handleClearCart}
                    >
                        <DeleteOutlined />
                        Xóa tất cả
                    </button>
                </div>
            </div>
            
            <div className="cart_content">
                <div className="cart_items">
                    {cartItems.map((item) => (
                        <div key={item.id + "_" + item.size} className="cart_item">
                            <div className="item_image">
                                <img src={item.img} alt={item.name} />
                            </div>
                            <div className="item_details">
                                <h3>{item.name}{item.size ? ` - ${item.size}` : ""}</h3>
                                <p className="item_category">
                                    {item.category_detail_name}
                                </p>
                                <div className="item_price">
                                    <span className="sale_price">
                                        {formatNumber(item.salePrice)}đ
                                    </span>
                                    {item.price !== item.salePrice && (
                                        <span className="original_price">
                                            {formatNumber(item.price)}đ
                                        </span>
                                    )}
                                </div>
                                {ineligibleReasonByProductId[item.id] && (
                                    <div className="item_voucher_warning">
                                        <WarningOutlined />
                                        Sản phẩm này không được áp dụng mã giảm giá
                                    </div>
                                )}
                            </div>
                            <div className="item_quantity">
                                <button
                                    onClick={() => updateQuantity(item.id, item.quantity - 1, item.size)}
                                    disabled={item.quantity <= 1}
                                >
                                    <MinusOutlined />
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                    onClick={() => updateQuantity(item.id, item.quantity + 1, item.size)}
                                >
                                    <PlusOutlined />
                                </button>
                            </div>
                            <div className="item_total">
                                <span>{formatNumber(item.salePrice * item.quantity)}đ</span>
                            </div>
                            <div className="item_actions">
                                <button onClick={() => handleRemoveItem(item.id, item.size)}>
                                    <DeleteOutlined />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="cart_summary">
                    <h2>Tổng quan đơn hàng</h2>
                    <div className="summary_item">
                        <span>Tạm tính ({cartItems.length} sản phẩm):</span>
                        <span>{formatNumber(getCartTotal())}đ</span>
                    </div>
                    <div className="summary_item">
                        <span>Phí vận chuyển:</span>
                        <span>Miễn phí</span>
                    </div>

                    <CyanTheme>
                        <div className="voucher_box">
                            {appliedCode ? (
                                <div className="voucher_applied">
                                    <div className="voucher_applied_info">
                                        <TagOutlined />
                                        <span>Mã <b>{appliedCode}</b> đã áp dụng</span>
                                    </div>
                                    <button className="voucher_remove_btn" onClick={handleRemoveVoucher}>
                                        <CloseOutlined />
                                    </button>
                                </div>
                            ) : (
                                <div className="voucher_input_row">
                                    <Input
                                        placeholder="Nhập mã giảm giá"
                                        value={voucherInput}
                                        onChange={(e) => setVoucherInput(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleApplyVoucher()}
                                    />
                                    <Button
                                        type="primary"
                                        className="shop-btn"
                                        onClick={handleApplyVoucher}
                                        loading={voucherLoading}
                                    >
                                        Áp dụng
                                    </Button>
                                </div>
                            )}
                            {voucherError && (
                                <div className="voucher_error">
                                    <CloseCircleOutlined />
                                    {voucherError}
                                </div>
                            )}
                            {voucherResult?.valid && voucherResult?.message && (
                                <div className="voucher_success_message">{voucherResult.message}</div>
                            )}
                        </div>
                    </CyanTheme>

                    {discountAmount > 0 && (
                        <div className="summary_item summary_discount">
                            <span>Giảm giá:</span>
                            <span>-{formatNumber(discountAmount)}đ</span>
                        </div>
                    )}

                    <div className="summary_total">
                        <span>Tổng cộng:</span>
                        <span>{formatNumber(finalTotal)}đ</span>
                    </div>
                    <button
                        className="checkout_button"
                        onClick={handleCheckout}
                    >
                        <CreditCardOutlined />
                        Thanh toán ngay
                    </button>
                    <button
                        className="continue_shopping"
                        onClick={() => navigate("/")}
                    >
                        <ArrowLeftOutlined />
                        Tiếp tục mua sắm
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Cart; 