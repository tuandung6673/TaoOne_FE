import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Form, Input } from "antd";
import { useCallback, useState } from "react";
import { accountApi } from "../api";
import { useToast } from "../../../shared/ui/useToast";
import AppForm from "../../../shared/ui/form/AppForm";
import { useToastOnFailed } from "../../../shared/ui/form/useToastOnFailed";
import { minLengthRule, sameAsRule } from "../../../shared/utils/formRules";
import "./ChangePassword.scss";

// Mắt mở khi mật khẩu đang ẩn, như nút cũ.
const renderEye = (visible: boolean) => (visible ? <EyeInvisibleOutlined /> : <EyeOutlined />);

interface ChangePasswordValues {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

function ChangePassword() {
    const toast = useToast();
    const [form] = Form.useForm<ChangePasswordValues>();
    const onFailed = useToastOnFailed();
    const [saving, setSaving] = useState(false);

    const handleSubmit = useCallback(async ({ oldPassword, newPassword }: ChangePasswordValues) => {
        setSaving(true);
        try {
            const response = await accountApi.postChangePassword({
                old_password: oldPassword,
                new_password: newPassword,
            });
            if (response?.status && response.status !== "success") {
                throw new Error(response.message || "change password failed");
            }
            toast.show({
                severity: "success",
                summary: "Thành công",
                detail: "Đổi mật khẩu thành công",
            });
            form.resetFields();
        } catch (error: any) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: error?.response?.data?.message || "Mật khẩu cũ không đúng",
            });
        } finally {
            setSaving(false);
        }
    }, [toast, form]);

    return (
        <div className="change-password">
            <h2>Đổi mật khẩu</h2>
            <AppForm form={form} toastErrors onFinish={handleSubmit} onFinishFailed={onFailed}>
                <Form.Item
                    className="form-group"
                    label="Mật khẩu hiện tại"
                    name="oldPassword"
                    htmlFor="old-password"
                    rules={[{ required: true, message: "Vui lòng nhập mật khẩu hiện tại" }]}
                >
                    <Input.Password iconRender={renderEye} id="old-password" />
                </Form.Item>
                <Form.Item
                    className="form-group"
                    label="Mật khẩu mới"
                    name="newPassword"
                    htmlFor="new-password"
                    dependencies={["confirmPassword"]}
                    rules={[
                        { required: true, message: "Vui lòng nhập mật khẩu mới" },
                        minLengthRule(6, "Mật khẩu mới phải có ít nhất 6 ký tự"),
                    ]}
                >
                    <Input.Password iconRender={renderEye} id="new-password" />
                </Form.Item>
                <Form.Item
                    className="form-group"
                    label="Nhập lại mật khẩu mới"
                    name="confirmPassword"
                    htmlFor="confirm-password"
                    dependencies={["newPassword"]}
                    rules={[
                        { required: true, message: "Vui lòng nhập lại mật khẩu mới" },
                        sameAsRule("newPassword", "Mật khẩu mới nhập lại không khớp"),
                    ]}
                >
                    <Input.Password iconRender={renderEye} id="confirm-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" className="shop-btn" loading={saving}>
                    Đổi mật khẩu
                </Button>
            </AppForm>
        </div>
    );
}

export default ChangePassword;
