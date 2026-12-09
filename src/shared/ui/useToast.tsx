import { CheckOutlined, CloseCircleOutlined, InfoCircleOutlined, WarningOutlined } from "@ant-design/icons";
import { App } from "antd";
import { ReactNode, useMemo } from "react";

export interface ToastMessage {
    severity?: "success" | "info" | "warn" | "error";
    summary?: ReactNode;
    detail?: ReactNode;
    // Thời gian hiện, tính bằng mili giây.
    life?: number;
}

// Mặc định giống Toast của PrimeReact.
const DEFAULT_LIFE = 3000;

// Icon nét mảnh giống Toast cũ.
const ICONS = {
    success: <CheckOutlined />,
    info: <InfoCircleOutlined />,
    warn: <WarningOutlined />,
    error: <CloseCircleOutlined />,
};

// Thông báo góc màn hình. Cần nằm trong <App> của antd.
export function useToast() {
    const { notification } = App.useApp();

    return useMemo(
        () => ({
            show: ({ severity = "info", summary, detail, life = DEFAULT_LIFE }: ToastMessage) => {
                notification[severity === "warn" ? "warning" : severity]({
                    message: summary,
                    description: detail,
                    icon: ICONS[severity],
                    duration: life / 1000,
                    placement: "topRight",
                });
            },
        }),
        [notification]
    );
}
