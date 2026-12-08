import { ReactNode } from "react";
import { ConfigProvider } from "antd";
import { useTheme } from "../../../core/theme/ThemeContext";
import { storefrontThemes } from "../../theme";

// Phải nằm trong ThemeProvider để component antd đổi theo chế độ sáng/tối.
function StorefrontThemeProvider({ children }: { children: ReactNode }) {
    const { theme } = useTheme();

    return <ConfigProvider theme={storefrontThemes[theme]}>{children}</ConfigProvider>;
}

export default StorefrontThemeProvider;
