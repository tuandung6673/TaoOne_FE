import { Form, FormProps } from "antd";
import { ReactNode } from "react";

interface AppFormProps<Values> extends Omit<FormProps<Values>, "children"> {
    children?: ReactNode;
    // Báo lỗi bằng toast (xem useToastOnFailed): ẩn chữ lỗi dưới ô, giữ viền đỏ.
    toastErrors?: boolean;
    // Chỉ kiểm tra khi bấm gửi; lỗi của ô tự mất khi người dùng sửa ô đó (giống các form cũ tự viết).
    validateOnSubmit?: boolean;
}

// Form chuẩn của dự án: nhãn nằm trên ô, không hiện dấu * tự động (dấu * đã nằm trong chữ nhãn),
// không tự cuộn tới ô lỗi như form cũ.
function AppForm<Values = any>({
    toastErrors,
    validateOnSubmit,
    className,
    children,
    form,
    onValuesChange,
    ...rest
}: AppFormProps<Values>) {
    const [ownForm] = Form.useForm();
    const instance = form ?? ownForm;
    const classes = ["app-form", toastErrors ? "form-toast-errors" : "", className].filter(Boolean).join(" ");

    return (
        <Form
            layout="vertical"
            requiredMark={false}
            scrollToFirstError={false}
            className={classes}
            validateTrigger={validateOnSubmit ? [] : undefined}
            form={instance}
            onValuesChange={(changed, all) => {
                if (validateOnSubmit) {
                    instance.setFields(Object.keys(changed as object).map((name) => ({ name, errors: [] })) as any);
                }
                onValuesChange?.(changed, all);
            }}
            {...(rest as Omit<FormProps, "children">)}
        >
            {children}
        </Form>
    );
}

export default AppForm;
