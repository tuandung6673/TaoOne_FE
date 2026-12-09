import { SlidersOutlined } from "@ant-design/icons";
import { Button, Popover } from "antd";
import { ReactNode } from "react";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: ReactNode;
}

// Nút "Bộ lọc" mở khung chọn điều kiện.
function FilterPopover({ open, onOpenChange, children }: Props) {
    return (
        <div className="filter-btn">
            <Popover
                trigger="click"
                placement="bottomRight"
                open={open}
                onOpenChange={onOpenChange}
                content={<div className="search_advance">{children}</div>}
                styles={{ body: { padding: "10px 0" } }}
            >
                <Button type="primary" icon={<SlidersOutlined rotate={90} />}>Bộ lọc</Button>
            </Popover>
        </div>
    );
}

export default FilterPopover;
