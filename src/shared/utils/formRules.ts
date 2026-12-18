import type { Rule, RuleRender } from "antd/es/form";
import { isValidPhone } from "./phone";

// Các luật kiểm tra dùng chung cho Form.Item. Chữ báo lỗi do từng màn hình truyền vào.
// Bắt buộc nhập thì dùng luật có sẵn của antd: { required: true, message } (thêm whitespace: true nếu cần cắt khoảng trắng).

// Số điện thoại đúng định dạng; để trống thì bỏ qua (luật bắt buộc lo phần đó).
export const phoneRule = (message: string): Rule => ({
    validator: (_, value) =>
        !value || isValidPhone(String(value)) ? Promise.resolve() : Promise.reject(new Error(message)),
});

// Độ dài tối thiểu; để trống thì bỏ qua.
export const minLengthRule = (min: number, message: string): Rule => ({
    validator: (_, value) =>
        !value || String(value).length >= min ? Promise.resolve() : Promise.reject(new Error(message)),
});

// Giá trị phải bằng ô khác (ví dụ nhập lại mật khẩu). Ô kia cần khai báo dependencies trỏ về ô này nếu muốn kiểm tra lại khi nó đổi.
export const sameAsRule =
    (field: string, message: string): RuleRender =>
    ({ getFieldValue }) => ({
        validator: (_, value) =>
            !value || getFieldValue(field) === value ? Promise.resolve() : Promise.reject(new Error(message)),
    });

// Checkbox lưu 1/0 như dữ liệu backend: Form.Item {...flagField}.
export const flagField = {
    valuePropName: "checked",
    getValueProps: (value: unknown) => ({ checked: value === 1 || value === true }),
    normalize: (value: unknown) => (value ? 1 : 0),
};
