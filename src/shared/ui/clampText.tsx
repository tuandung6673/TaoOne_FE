import { ReactNode } from "react";

// Dùng làm `render` của cột chữ trong antd Table: tối đa 2 dòng, dài hơn thì hiện "...".
// Rê chuột vào để xem đầy đủ. Kiểu dáng ở shared/styles/_antd.scss.
export const clampText = (value: ReactNode) => (
    <div
        className="cell-clamp"
        title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}
    >
        {value}
    </div>
);
