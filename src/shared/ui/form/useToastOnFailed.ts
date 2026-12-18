import type { FormProps } from "antd";
import { ReactNode, useCallback, useRef } from "react";
import { ToastMessage, useToast } from "../useToast";

type FailedInfo = Parameters<NonNullable<FormProps["onFinishFailed"]>>[0];

interface Options {
    severity?: ToastMessage["severity"];
    summary?: ReactNode;
    life?: number;
    // Mặc định hiện lỗi đầu tiên; truyền hàm này để tự chọn chữ (nhận danh sách lỗi và thông tin gốc).
    detail?: (messages: string[], info: FailedInfo) => ReactNode;
}

// Trả về onFinishFailed hiện lỗi kiểm tra bằng toast, dùng cho form báo lỗi kiểu toast.
export function useToastOnFailed(options: Options = {}) {
    const toast = useToast();
    const optionsRef = useRef(options);
    optionsRef.current = options;

    return useCallback(
        (info: FailedInfo) => {
            const { severity = "error", summary = "Lỗi", life, detail } = optionsRef.current;
            const messages = info.errorFields.flatMap((field) => field.errors);
            toast.show({ severity, summary, life, detail: detail ? detail(messages, info) : messages[0] });
        },
        [toast],
    );
}
