import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { isJwtExpired } from "./jwt";
import ProtectedRoute from "./ProtectedRoute";
import RequireAuth from "./RequireAuth";
import { clearAuth, setAuth } from "./useAuth";

const jwt = (exp: number) => `header.${btoa(JSON.stringify({ exp }))}.signature`;
const nowInSeconds = () => Math.floor(Date.now() / 1000);

const renderGuard = (guard: JSX.Element) =>
    render(
        <MemoryRouter initialEntries={["/private"]}>
            <Routes>
                <Route path="/private" element={guard}>
                    <Route index element={<div>nội dung riêng</div>} />
                </Route>
                <Route path="/login" element={<div>trang đăng nhập</div>} />
                <Route path="/" element={<div>trang chủ</div>} />
            </Routes>
        </MemoryRouter>
    );

beforeEach(() => localStorage.clear());

test("isJwtExpired phân biệt token còn hạn và hết hạn", () => {
    expect(isJwtExpired(jwt(nowInSeconds() + 60))).toBe(false);
    expect(isJwtExpired(jwt(nowInSeconds() - 60))).toBe(true);
    expect(isJwtExpired("khong-phai-jwt")).toBe(false);
});

test("clearAuth xoá đủ token, username và role", () => {
    setAuth({ username: "an", role: "admin", token: "token-dai-hon-10" });
    clearAuth();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("username")).toBeNull();
    expect(localStorage.getItem("role")).toBeNull();
});

test("RequireAuth chuyển về đăng nhập và dọn dữ liệu khi token hết hạn", () => {
    setAuth({ username: "an", role: "customer", token: jwt(nowInSeconds() - 60) });
    renderGuard(<RequireAuth />);
    expect(screen.getByText("trang đăng nhập")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
});

test("ProtectedRoute chặn tài khoản không phải admin", () => {
    setAuth({ username: "an", role: "customer", token: jwt(nowInSeconds() + 60) });
    renderGuard(<ProtectedRoute />);
    expect(screen.getByText("trang chủ")).toBeInTheDocument();
});

test("ProtectedRoute cho admin vào", () => {
    setAuth({ username: "an", role: "admin", token: jwt(nowInSeconds() + 60) });
    renderGuard(<ProtectedRoute />);
    expect(screen.getByText("nội dung riêng")).toBeInTheDocument();
});
