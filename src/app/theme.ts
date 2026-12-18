// Theme Ant Design của ứng dụng.
// antd cần mã màu thật để tự sinh dải màu, nên các giá trị dưới đây được chép từ
// shared/styles/_tokens.scss và shared/styles/_theme-vars.scss. Đổi màu thì đổi cả hai nơi.
import { theme, ThemeConfig } from 'antd';

// Cùng font với component PrimeReact để hai thư viện không lệch chữ.
const fontFamily = 'var(--font-family)';

// Màu trạng thái và lớp phủ sau popup giống PrimeReact lara-light-cyan.
const sharedColors = { colorBgMask: 'rgba(0, 0, 0, 0.4)', colorSuccess: '#22c55e', colorWarning: '#f59e0b', colorError: '#ef4444' };

// Kích thước theo PrimeReact: ô nhập cao 40px, nút cao 46px, chữ 16px.
// Khai báo theo từng component để không làm đổi bảng và phân trang.
const control = { controlHeight: 40 };
const controlComponents: ThemeConfig['components'] = {
    Button: { controlHeight: 46, contentFontSize: 16, fontWeight: 700, paddingInline: 20 },
    Input: { ...control, inputFontSize: 16, paddingInline: 12 },
    InputNumber: { ...control, inputFontSize: 16, paddingInline: 12 },
    Select: { ...control, fontSize: 16, optionFontSize: 16 },
    DatePicker: { ...control, inputFontSize: 16 },
    Tabs: { titleFontSize: 16 },
    Checkbox: { controlInteractiveSize: 22, lineWidth: 2, borderRadiusSM: 6, fontSize: 16 },
    Radio: { radioSize: 22, dotSize: 12, lineWidth: 2, fontSize: 16 },
    Modal: { titleFontSize: 20 },
    // Màu nền khi tắt giống InputSwitch cũ.
    Switch: { trackHeight: 28, trackMinWidth: 48, handleSize: 24, colorTextQuaternary: '#d1d5db', colorTextTertiary: '#c3c9d2' },
};

// Dùng ở gốc ứng dụng, cho các màn hình nằm ngoài hai layout (đăng nhập).
export const baseTheme: ThemeConfig = {
    token: { ...sharedColors, fontFamily },
    components: controlComponents,
};

export const adminTheme: ThemeConfig = {
    algorithm: theme.defaultAlgorithm,
    // Chữ gợi ý trong ô nhập đậm như PrimeReact.
    token: { ...sharedColors, colorPrimary: '#06b6d4', colorTextPlaceholder: '#6b7280', fontFamily },
    // Cỡ chữ bằng bảng PrimeReact trước đây.
    components: { ...controlComponents, Table: { cellFontSize: 16 }, Rate: { starColor: '#06b6d4', starSize: 16 } },
};

export const storefrontThemes: Record<'light' | 'dark', ThemeConfig> = {
    light: {
        algorithm: theme.defaultAlgorithm,
        token: { ...sharedColors, colorPrimary: '#7CBD43', fontFamily },
        components: controlComponents,
    },
    dark: {
        algorithm: theme.darkAlgorithm,
        token: {
            ...sharedColors,
            colorPrimary: '#8FD658',
            colorBgBase: '#121212',
            colorBgContainer: '#1E1E1E',
            colorBgElevated: '#242424',
            colorTextBase: '#F1F1F1',
            colorBorder: '#3A3A3C',
            fontFamily,
        },
        components: controlComponents,
    },
};
