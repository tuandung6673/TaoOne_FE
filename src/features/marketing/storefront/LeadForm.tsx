import { Button, Form, Input } from "antd";
import { useMemo, useState } from "react";
import TelebotService from "../../../core/notification/telebot.service";
import { marketingApi } from "../api";
import "./LeadForm.scss";
import { AdviseForm } from "../types";
import AppForm from "../../../shared/ui/form/AppForm";
import { phoneRule } from "../../../shared/utils/formRules";
import { useToast } from "../../../shared/ui/useToast";
import CyanTheme from "../../../core/theme/CyanTheme";

type LeadFormState = {
    name: string;
    phone: string;
    // email: string;
    note: string;
};

type Props = {
    source: string; // e.g. "event"
};

function LeadForm({ source }: Props) {
    const toast = useToast();
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm<LeadFormState>();
    const [submittedPhone, setSubmittedPhone] = useState("");

    const nowText = useMemo(() => new Date().toLocaleString("vi-VN"), []);

    const handleSubmit = async (values: LeadFormState) => {
        if (loading) return;
        setLoading(true);
        try {
            const route = typeof window !== "undefined" ? window.location.pathname : "";
            const normalizedPhone = values.phone.replace(/\s|\.|-/g, "");
            const advisePayload: AdviseForm = {
                name: values.name,
                phone: normalizedPhone,
                note: values.note,
                source,
                status: 0,
                submitDate: '',
            };

            // 1) Save advise to backend first (but still send Telegram even if it fails)
            let apiError: unknown = null;
            try {
                await marketingApi.postAdvise(advisePayload);
            } catch (err) {
                apiError = err;
            }

            const msg =
                `🧾 LEAD EVENT (Apple Watch)\n` +
                `- Thời gian: ${new Date().toLocaleString("vi-VN")}\n` +
                `- Nguồn: ${source}\n` +
                `- Route: ${route}\n\n` +
                `- KH: ${values.name}\n` +
                `- SĐT: ${normalizedPhone}\n` +
                // (form.email ? `- Email: ${form.email}\n` : "") +
                (values.note ? `- Ghi chú: ${values.note}\n` : "");

            // 2) Keep sending Telegram message
            try {
                await TelebotService.postMessage(msg);
            } catch {
                // Telegram errors shouldn't block UX since backend might succeed/fail independently.
            }

            if (apiError) throw apiError;

            setSubmittedPhone(values.phone);
            setSent(true);
            toast.show({
                severity: "success",
                summary: "Đã ghi nhận",
                detail: "TaoOne sẽ sớm liên hệ với bạn.",
            });
        } catch (e) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không gửi được thông tin. Vui lòng thử lại.",
            });
        } finally {
            setLoading(false);
        }
    };

    if (sent) {
        return (
            <div className="lead-form-thanks">
                <div className="lead-form-thanks-title">Cảm ơn bạn đã đăng ký.</div>
                <div className="lead-form-thanks-desc">
                    TaoOne sẽ liên hệ theo số <b>{submittedPhone}</b>. (Ghi nhận lúc {nowText})
                </div>
                <div className="lead-form-thanks-actions">
                    <Button
                        type="primary"
                        className="shop-btn lead-form-secondary"
                        onClick={() => {
                            setSent(false);
                            form.resetFields();
                        }}
                    >
                        Gửi thêm 1 đăng ký
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <CyanTheme>
            <div className="lead-form-wrap">

                <AppForm
                    form={form}
                    validateOnSubmit
                    initialValues={{ name: "", phone: "", note: "" }}
                    onFinish={handleSubmit}
                >
                    <div className="lead-form-grid">
                        <Form.Item
                            className="lead-form-field"
                            label={<span className="lead-form-label">Họ và tên *</span>}
                            name="name"
                            rules={[{ required: true, whitespace: true, message: "(*) Họ và tên là bắt buộc" }]}
                        >
                            <Input className="w-full" placeholder="Họ tên của bạn" />
                        </Form.Item>

                        <Form.Item
                            className="lead-form-field"
                            label={<span className="lead-form-label">Số điện thoại *</span>}
                            name="phone"
                            validateFirst
                            rules={[
                                { required: true, whitespace: true, message: "(*) Số điện thoại là bắt buộc" },
                                phoneRule("(*) Số điện thoại chưa đúng định dạng"),
                            ]}
                        >
                            <Input className="w-full" placeholder="Số điện thoại của bạn" inputMode="tel" />
                        </Form.Item>

                        <Form.Item
                            className="lead-form-field-full"
                            label={<span className="lead-form-label">Ghi chú</span>}
                            name="note"
                        >
                            <Input.TextArea
                                className="w-full shop-textarea"
                                placeholder="Ví dụ: muốn tư vấn mẫu/size, ngân sách, khung giờ tiện nghe máy..."
                                autoSize
                            />
                        </Form.Item>
                    </div>

                    <div className="lead-form-actions">
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            disabled={loading}
                            className="shop-btn lead-form-primary"
                        >
                            {loading ? "Đang gửi..." : "Đăng ký nhận ưu đãi"}
                        </Button>
                        <div className="lead-form-policy">
                            Bằng việc gửi, bạn đồng ý để TaoOne liên hệ tư vấn và cung cấp thông tin ưu đãi. (Nội dung chính sách sẽ
                            được cập nhật minh bạch.)
                        </div>
                    </div>
                </AppForm>
            </div>
        </CyanTheme>
    );
}

export default LeadForm;

