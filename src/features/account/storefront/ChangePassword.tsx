import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useCallback, useState } from "react";
import { accountApi } from "../api";
import { useToast } from "../../../shared/ui/useToast";
import "./ChangePassword.scss";

function ChangePassword() {
    const toast = useToast();
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (newPassword.length < 6) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Mật khẩu mới phải có ít nhất 6 ký tự",
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Mật khẩu mới nhập lại không khớp",
            });
            return;
        }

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
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error: any) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: error?.response?.data?.message || "Mật khẩu cũ không đúng",
            });
        } finally {
            setSaving(false);
        }
    }, [newPassword, confirmPassword, toast, oldPassword]);

    return (
        <div className="change-password">
            <h2>Đổi mật khẩu</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="old-password">Mật khẩu hiện tại</label>
                    <div className="password-input">
                        <input
                            type={showOldPassword ? "text" : "password"}
                            id="old-password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            tabIndex={-1}
                            className="password-input__toggle"
                            onClick={() => setShowOldPassword((prev) => !prev)}
                            aria-label={showOldPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        >
                            {showOldPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                        </button>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="new-password">Mật khẩu mới</label>
                    <div className="password-input">
                        <input
                            type={showNewPassword ? "text" : "password"}
                            id="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            minLength={6}
                            required
                        />
                        <button
                            type="button"
                            tabIndex={-1}
                            className="password-input__toggle"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        >
                            {showNewPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                        </button>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
                    <div className="password-input">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            id="confirm-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            minLength={6}
                            required
                        />
                        <button
                            type="button"
                            tabIndex={-1}
                            className="password-input__toggle"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        >
                            {showConfirmPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                        </button>
                    </div>
                </div>
                <Button type="primary" htmlType="submit" className="shop-btn" loading={saving}>
                    Đổi mật khẩu
                </Button>
            </form>
        </div>
    );
}

export default ChangePassword;
