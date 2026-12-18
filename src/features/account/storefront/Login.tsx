import { Button, Form, Input } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROLE } from '../../../core/routing/routes';
import { AuthResponseData, USER_ROLE } from '../../../core/auth/types';
import { clearAuthStorage, setAuth } from '../../../core/auth/useAuth';
import bg from '../assets/trees.png';
import { accountApi } from '../api';
import { useToast } from "../../../shared/ui/useToast";
import AppForm from "../../../shared/ui/form/AppForm";
import { useToastOnFailed } from "../../../shared/ui/form/useToastOnFailed";
import { minLengthRule, sameAsRule } from "../../../shared/utils/formRules";
import './Login.scss';

type AuthTab = 'login' | 'register';

interface LoginValues {
    username: string;
    password: string;
}

interface RegisterValues extends LoginValues {
    confirmPassword: string;
}

const redirectByRole = (navigate: ReturnType<typeof useNavigate>, role: string) => {
    if (role === USER_ROLE.admin) {
        navigate(ROLE.admin);
    } else {
        navigate('/');
    }
};

const LoginForm = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const [tab, setTab] = useState<AuthTab>('login');

    // Hai form giữ giá trị khi chuyển qua lại giữa các tab.
    const [loginForm] = Form.useForm<LoginValues>();
    const [registerForm] = Form.useForm<RegisterValues>();
    const onFailed = useToastOnFailed();

    // Redirect if already logged in
    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (token && token.trim() !== '') {
            redirectByRole(navigate, role || '');
        } else {
            // Clear any stale data
            clearAuthStorage();
        }
    }, [navigate]);

    const handleAuthSuccess = useCallback((data: AuthResponseData, successMessage: string) => {
        setAuth(data);
        toast.show({
            severity: 'success',
            summary: 'Thành công',
            detail: successMessage,
        });
        redirectByRole(navigate, data.role);
    }, [navigate, toast]);

    const handleSubmit = useCallback(async ({ username, password }: LoginValues) => {
        const data = { username, password };
        try {
            const response = await accountApi.postLogin(data);
            if (response.status === "success") {
                handleAuthSuccess(response.data, "Đăng nhập thành công !");
            } else {
                toast.show({
                    severity: "error",
                    summary: "Lỗi",
                    detail: response.message || "Đăng nhập thất bại!",
                });
            }
        } catch (error: any) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: error?.response?.data?.message || "Tài khoản hoặc mật khẩu không đúng",
            });
        }
    }, [handleAuthSuccess, toast]);

    const handleRegisterSubmit = useCallback(async ({ username, password }: RegisterValues) => {
        const data = { username, password };
        try {
            const response = await accountApi.postRegister(data);
            if (response.status === "success") {
                handleAuthSuccess(response.data, "Đăng ký thành công !");
            } else {
                toast.show({
                    severity: "error",
                    summary: "Lỗi",
                    detail: response.message || "Đăng ký thất bại!",
                });
            }
        } catch (error: any) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: error?.response?.data?.message || "Tài khoản đã tồn tại",
            });
        }
    }, [handleAuthSuccess, toast]);

    return (
        <div className='login-container'>
            <div className="login-bg">
                <img src={bg} alt="bg" />
            </div>
            <div className="login-form">
                <div className="login-tabs">
                    <button
                        type="button"
                        className={`login-tab ${tab === 'login' ? 'login-tab-active' : ''}`}
                        onClick={() => setTab('login')}
                    >
                        Đăng nhập
                    </button>
                    <button
                        type="button"
                        className={`login-tab ${tab === 'register' ? 'login-tab-active' : ''}`}
                        onClick={() => setTab('register')}
                    >
                        Đăng ký
                    </button>
                </div>

                {tab === 'login' ? (
                    <AppForm form={loginForm} toastErrors onFinish={handleSubmit} onFinishFailed={onFailed}>
                        <Form.Item
                            className="form-group"
                            label="Tài khoản:"
                            name="username"
                            htmlFor="username"
                            rules={[{ required: true, message: "Vui lòng nhập tài khoản" }]}
                        >
                            <Input id="username" />
                        </Form.Item>
                        <Form.Item
                            className="form-group"
                            label="Mật khẩu:"
                            name="password"
                            htmlFor="password"
                            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
                        >
                            <Input.Password id="password" visibilityToggle={false} />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" className="login-submit">Đăng nhập</Button>
                    </AppForm>
                ) : (
                    <AppForm form={registerForm} toastErrors onFinish={handleRegisterSubmit} onFinishFailed={onFailed}>
                        <Form.Item
                            className="form-group"
                            label="Tài khoản:"
                            name="username"
                            htmlFor="register-username"
                            rules={[{ required: true, message: "Vui lòng nhập tài khoản" }]}
                        >
                            <Input id="register-username" />
                        </Form.Item>
                        <Form.Item
                            className="form-group"
                            label="Mật khẩu:"
                            name="password"
                            htmlFor="register-password"
                            dependencies={["confirmPassword"]}
                            rules={[
                                { required: true, message: "Vui lòng nhập mật khẩu" },
                                minLengthRule(6, "Mật khẩu phải có ít nhất 6 ký tự"),
                            ]}
                        >
                            <Input.Password id="register-password" visibilityToggle={false} />
                        </Form.Item>
                        <Form.Item
                            className="form-group"
                            label="Nhập lại mật khẩu:"
                            name="confirmPassword"
                            htmlFor="register-confirm-password"
                            dependencies={["password"]}
                            rules={[
                                { required: true, message: "Vui lòng nhập lại mật khẩu" },
                                sameAsRule("password", "Mật khẩu nhập lại không khớp"),
                            ]}
                        >
                            <Input.Password id="register-confirm-password" visibilityToggle={false} />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" className="login-submit">Đăng ký</Button>
                    </AppForm>
                )}
            </div>
        </div>
    );
};

export default LoginForm;
