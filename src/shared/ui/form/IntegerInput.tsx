import { Input, InputProps } from "antd";
import { intKeyFilter } from "../../utils/intKeyFilter";

interface IntegerInputProps extends Omit<InputProps, "value" | "onChange" | "type"> {
    value?: number | string | null;
    // "string": trả chuỗi số như người dùng gõ (giữ kiểu dữ liệu form cũ); "number": trả số, ô trống trả null.
    valueType?: "string" | "number";
    // Hiện dấu chấm phân cách hàng nghìn (kiểu vi-VN) khi hiển thị.
    thousands?: boolean;
    onChange?: (value: any) => void;
}

const GROUP_SEPARATOR = /\./g;

function toDisplay(value: IntegerInputProps["value"], thousands?: boolean) {
    if (value === null || value === undefined || value === "") return "";
    const text = String(value);
    if (!thousands || !/^-?\d+$/.test(text)) return text;
    return Number(text).toLocaleString("vi-VN");
}

// Ô nhập số nguyên: chỉ cho gõ chữ số và dấu trừ, dùng được trong Form.Item.
function IntegerInput({ value, valueType = "string", thousands, onChange, ...rest }: IntegerInputProps) {
    return (
        <Input
            {...intKeyFilter}
            {...rest}
            value={toDisplay(value, thousands)}
            onChange={(e) => {
                const raw = thousands ? e.target.value.replace(GROUP_SEPARATOR, "") : e.target.value;
                if (valueType === "number") onChange?.(raw === "" || !/^-?\d+$/.test(raw) ? null : Number(raw));
                else onChange?.(raw);
            }}
        />
    );
}

export default IntegerInput;
