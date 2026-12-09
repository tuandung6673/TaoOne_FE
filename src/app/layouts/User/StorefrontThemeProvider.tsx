import { ReactNode } from "react";
import { App as AntApp, ConfigProvider } from "antd";
import { useTheme } from "../../../core/theme/ThemeContext";
import { storefrontThemes } from "../../theme";

// Phải nằm trong ThemeProvider để component antd đổi theo chế độ sáng/tối.
function StorefrontThemeProvider({ children }: { children: ReactNode }) {
    const { theme } = useTheme();

    // AntApp đặt trong ConfigProvider để thông báo, hộp xác nhận theo đúng màu sáng/tối.
    return (
        <ConfigProvider theme={storefrontThemes[theme]}>
            <AntApp component={false}>{children}</AntApp>
        </ConfigProvider>
    );
}

export default StorefrontThemeProvider;
