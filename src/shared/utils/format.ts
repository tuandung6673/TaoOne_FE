export const formatNumber = (number: number) => new Intl.NumberFormat("vi-VN").format(number);

export const formatCurrency = (value: number) =>
    value.toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

// Ngày hiển thị; giá trị rỗng trả về "", chuỗi không phải ngày được giữ nguyên.
export const formatDate = (value: string | null) => {
    if (!value) return "";
    const d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleDateString("vi-VN");
};

// Ngày dạng yyyy-MM-dd để gửi lên API.
export const formatDateParam = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
};
