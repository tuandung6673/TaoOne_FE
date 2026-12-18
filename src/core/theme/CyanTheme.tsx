import { ConfigProvider } from "antd";
import { ReactNode } from "react";
import { useTheme } from "./ThemeContext";

// Ô nhập, ô chọn, ô đánh dấu trong các form bán hàng trước đây dùng màu xanh lơ của PrimeReact,
// khác màu chính (xanh lá) của trang. Giao diện tối giữ màu theo theme chung.
// Chữ gợi ý đậm như trước, ô bị khóa giữ nền trắng.
const LIGHT = { token: { colorPrimary: "#06b6d4", colorTextPlaceholder: "#6b7280", colorBgContainerDisabled: "#ffffff" } };
const DARK = { token: { colorTextPlaceholder: "#8f8f94" } };

function CyanTheme({ children }: { children: ReactNode }) {
    const { theme } = useTheme();
    return <ConfigProvider theme={theme === "light" ? LIGHT : DARK}>{children}</ConfigProvider>;
}

export default CyanTheme;
