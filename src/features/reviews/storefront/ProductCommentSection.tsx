import { CheckOutlined, CloseOutlined, EditOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import { Button, Form, Input, Rate } from "antd";
import { useEffect, useState } from "react";
import { ProductCommentForm, ProductCommentSummary } from "../types";
import { reviewsApi } from "../api";
import "./ProductCommentSection.scss";
import StarRating from "../../../shared/ui/StarRating";
import AppForm from "../../../shared/ui/form/AppForm";
import { phoneRule } from "../../../shared/utils/formRules";
import { useToast } from "../../../shared/ui/useToast";
import CyanTheme from "../../../core/theme/CyanTheme";

const INITIAL_VISIBLE_COUNT = 5;
const LOAD_MORE_STEP = 5;

type FormState = {
    name: string;
    phone: string;
    content: string;
    rating: number;
};

const INITIAL_FORM: FormState = { name: "", phone: "", content: "", rating: 5 };

interface Props {
    productId?: string;
    summary: ProductCommentSummary;
    loading: boolean;
    onCommentPosted: () => void;
}

function maskPhone(phone: string) {
    const digits = (phone || "").replace(/\s+/g, "");
    if (digits.length <= 7) return digits;
    return `${digits.slice(0, 4)}****${digits.slice(-2)}`;
}

function formatCommentDate(value: string) {
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function getInitial(name: string) {
    return (name || "?").trim().charAt(0).toUpperCase();
}

function ProductCommentSection({ productId, summary, loading, onCommentPosted }: Props) {
    const toast = useToast();
    const [showForm, setShowForm] = useState(false);
    const [form] = Form.useForm<FormState>();
    const rating = Form.useWatch("rating", form) ?? INITIAL_FORM.rating;
    const [submitting, setSubmitting] = useState(false);
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

    // Reset local UI state when navigating between products (same route/component instance).
    useEffect(() => {
        setShowForm(false);
        form.resetFields();
        setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, [productId, form]);

    const handleSubmit = async (values: FormState) => {
        if (submitting || !productId) return;

        setSubmitting(true);
        try {
            const payload: ProductCommentForm = {
                product_id: productId,
                name: values.name.trim(),
                phone: values.phone.replace(/\s|\.|-/g, ""),
                content: values.content.trim(),
                rating: values.rating,
            };
            const res = await reviewsApi.postProductComment(payload);
            if (res?.status !== "success") {
                throw new Error(res?.message || "post comment failed");
            }

            toast.show({
                severity: "success",
                summary: "Cảm ơn bạn!",
                detail: "Đánh giá của bạn đã được đăng.",
            });
            form.resetFields();
            setShowForm(false);
            onCommentPosted();
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể gửi đánh giá. Vui lòng thử lại.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const visibleComments = summary.comments.slice(0, visibleCount);
    const hasMore = summary.comments.length > visibleCount;

    return (
        <CyanTheme>
            <div className="product-comment-wrap">

                <div className="product-comment-summary-card">
                    <div className="product-comment-summary-score">
                        <div className="product-comment-summary-number">{summary.average_rating.toFixed(1)}</div>
                        <StarRating value={summary.average_rating} size={16} />
                        <div className="product-comment-summary-count">
                            {summary.total_count > 0 ? `${summary.total_count} đánh giá` : "Chưa có đánh giá"}
                        </div>
                    </div>
                    <div className="product-comment-summary-divider" />
                    <div className="product-comment-summary-prompt">
                        <p>Hãy chia sẻ trải nghiệm của bạn để giúp những khách hàng khác lựa chọn tốt hơn.</p>
                        <Button
                            type="primary"
                            icon={showForm ? <CloseOutlined /> : <EditOutlined />}
                            className={`product-comment-pill-btn ${showForm ? "product-comment-pill-btn-outlined" : ""}`}
                            onClick={() => setShowForm((prev) => !prev)}
                        >
                            {showForm ? "Đóng" : "Viết đánh giá"}
                        </Button>
                    </div>
                </div>

                {showForm && (
                    <AppForm
                        form={form}
                        validateOnSubmit
                        initialValues={INITIAL_FORM}
                        className="product-comment-form-box"
                        onFinish={handleSubmit}
                    >
                        <Form.Item
                            className="product-comment-form-field"
                            label="Đánh giá của bạn *"
                            name="rating"
                            rules={[{ required: true, type: "number", min: 1, max: 5, message: "(*) Vui lòng chọn số sao" }]}
                        >
                            <Rate
                                allowClear={false}
                                // Sao chưa chọn hiện dạng viền như trước.
                                character={({ index = 0 }) => (index < rating ? <StarFilled /> : <StarOutlined />)}
                                className="product-comment-form-rating"
                            />
                        </Form.Item>
                        <div className="product-comment-form-grid">
                            <Form.Item
                                className="product-comment-form-field"
                                label="Họ và tên *"
                                name="name"
                                rules={[{ required: true, whitespace: true, message: "(*) Họ và tên là bắt buộc" }]}
                            >
                                <Input className="w-full" placeholder="Tên của bạn" />
                            </Form.Item>
                            <Form.Item
                                className="product-comment-form-field"
                                label="Số điện thoại *"
                                name="phone"
                                validateFirst
                                rules={[
                                    { required: true, whitespace: true, message: "(*) Số điện thoại là bắt buộc" },
                                    phoneRule("(*) Số điện thoại chưa đúng định dạng"),
                                ]}
                            >
                                <Input className="w-full" placeholder="Số điện thoại của bạn" inputMode="tel" />
                            </Form.Item>
                        </div>
                        <Form.Item
                            className="product-comment-form-field"
                            label="Nội dung *"
                            name="content"
                            rules={[{ required: true, whitespace: true, message: "(*) Vui lòng nhập nội dung đánh giá" }]}
                        >
                            <Input.TextArea
                                className="w-full shop-textarea"
                                placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                                autoSize
                                maxLength={1000}
                            />
                        </Form.Item>
                        <div className="product-comment-form-actions">
                            <Button
                                type="primary"
                                htmlType="submit"
                                disabled={submitting}
                                className="product-comment-pill-btn"
                            >
                                {submitting ? "Đang gửi..." : "Gửi đánh giá"}
                            </Button>
                        </div>
                    </AppForm>
                )}

                <div className="product-comment-list">
                    {loading && summary.comments.length === 0 ? (
                        <div className="product-comment-empty">Đang tải đánh giá...</div>
                    ) : visibleComments.length === 0 ? (
                        <div className="product-comment-empty">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản phẩm này!</div>
                    ) : (
                        visibleComments.map((comment) => (
                            <div className="product-comment-item" key={comment.id}>
                                <div className="product-comment-avatar">{getInitial(comment.name)}</div>
                                <div className="product-comment-item-body">
                                    <div className="product-comment-item-header">
                                        <span className="product-comment-item-name">
                                            {comment.name}
                                            {comment.is_verified && (
                                                <span
                                                    className="product-comment-verified-badge"
                                                    title="Đánh giá đã xác thực"
                                                >
                                                    <CheckOutlined />
                                                </span>
                                            )}
                                        </span>
                                        <span className="product-comment-item-date">{formatCommentDate(comment.created_at)}</span>
                                    </div>
                                    <div className="product-comment-item-meta">
                                        <StarRating value={comment.rating} size={12} />
                                        <span className="product-comment-item-phone">{maskPhone(comment.phone)}</span>
                                    </div>
                                    <p className="product-comment-item-content">{comment.content}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {hasMore && (
                    <div className="product-comment-load-more">
                        <Button
                            type="primary"
                            className="product-comment-pill-btn product-comment-pill-btn-outlined"
                            onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                        >
                            Xem thêm đánh giá
                        </Button>
                    </div>
                )}
            </div>
        </CyanTheme>
    );
}

export default ProductCommentSection;
