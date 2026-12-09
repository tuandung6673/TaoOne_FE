import { App } from "antd";
import { ReactNode, useCallback } from "react";

export interface ConfirmOptions {
    header: ReactNode;
    message: ReactNode;
    icon?: ReactNode;
    acceptLabel?: string;
    rejectLabel?: string;
    // Nút đồng ý màu đỏ, dùng cho thao tác xóa.
    danger?: boolean;
    accept: () => void;
}

// Hộp xác nhận. Cần nằm trong <App> của antd.
export function useConfirm() {
    const { modal } = App.useApp();

    return useCallback(
        ({ header, message, icon, acceptLabel = "Đồng ý", rejectLabel = "Hủy", danger, accept }: ConfirmOptions) => {
            modal.confirm({
                title: header,
                content: message,
                icon,
                okText: acceptLabel,
                cancelText: rejectLabel,
                okButtonProps: { danger },
                cancelButtonProps: { color: "primary", variant: "text" },
                // Kiểu dáng giống hộp xác nhận cũ, xem shared/styles/_antd.scss.
                className: "app-confirm",
                width: "fit-content",
                closable: true,
                centered: true,
                // Không trả về promise: đóng hộp ngay như trước, không chờ xử lý xong.
                onOk: () => {
                    accept();
                },
            });
        },
        [modal]
    );
}
