// Select của antd hiện nguyên mã khi giá trị chưa có trong danh sách (ví dụ danh sách đang tải).
// Hàm này trả về undefined trong trường hợp đó để ô chọn để trống.
export const knownValue = <V,>(options: { value: V }[], value: V | null | undefined): V | undefined =>
    options.some((option) => option.value === value) ? (value as V) : undefined;
