import { CalendarOutlined } from "@ant-design/icons";
import { DatePicker } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

interface DateRangeFieldProps {
    value?: (Date | null)[] | null;
    onChange?: (value: (Date | null)[] | null) => void;
    className?: string;
}

// Ô chọn khoảng ngày: giá trị là hai Date (đầu ngày) để khớp với dữ liệu form hiện tại.
function DateRangeField({ value, onChange, className }: DateRangeFieldProps) {
    return (
        <DatePicker.RangePicker
            className={`app-picker ${className ?? ""}`.trim()}
            value={value?.[0] && value[1] ? [dayjs(value[0]), dayjs(value[1])] : null}
            onChange={(values) =>
                onChange?.(values ? values.map((item) => (item as Dayjs).startOf("day").toDate()) : null)
            }
            format="DD/MM/YYYY"
            separator="-"
            placeholder={["", ""]}
            inputReadOnly
            allowClear={false}
            suffixIcon={<CalendarOutlined />}
        />
    );
}

export default DateRangeField;
