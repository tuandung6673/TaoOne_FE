import { render, screen } from "@testing-library/react";
import App from "./App";

// Kiểm tra toàn bộ router và mọi feature nạp được cùng nhau.
test("khách chưa đăng nhập vào /admin bị chuyển sang trang đăng nhập", async () => {
    window.history.pushState({}, "", "/admin");
    render(<App />);

    expect((await screen.findAllByText(/đăng nhập/i)).length).toBeGreaterThan(0);
    expect(window.location.pathname).toBe("/login");
});
