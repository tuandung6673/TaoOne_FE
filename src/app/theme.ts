// Theme Ant Design của ứng dụng.
// antd cần mã màu thật để tự sinh dải màu, nên các giá trị dưới đây được chép từ
// shared/styles/_tokens.scss và theme PrimeReact lara-light-cyan. Đổi màu thì đổi cả hai nơi.
import { theme, ThemeConfig } from 'antd';

// Cùng font với component PrimeReact để hai thư viện không lệch chữ.
const fontFamily = 'var(--font-family)';

export const adminTheme: ThemeConfig = {
    algorithm: theme.defaultAlgorithm,
    token: { colorPrimary: '#06b6d4', fontFamily },
    // Cỡ chữ bằng bảng PrimeReact trước đây.
    components: { Table: { cellFontSize: 16 } },
};

export const storefrontThemes: Record<'light' | 'dark', ThemeConfig> = {
    light: {
        algorithm: theme.defaultAlgorithm,
        token: { colorPrimary: '#7CBD43', fontFamily },
    },
    dark: {
        algorithm: theme.darkAlgorithm,
        token: {
            colorPrimary: '#8FD658',
            colorBgBase: '#121212',
            colorBgContainer: '#1E1E1E',
            colorBgElevated: '#242424',
            colorTextBase: '#F1F1F1',
            colorBorder: '#3A3A3C',
            fontFamily,
        },
    },
};
