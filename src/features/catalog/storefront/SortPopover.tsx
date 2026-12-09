import { CheckOutlined, DownOutlined } from "@ant-design/icons";
import { Popover } from "antd";
import { useState } from "react";

interface Props {
    options: { label: string; value: string }[];
    value: string;
    onChange: (value: string) => void;
    // Class của từng dòng; kiểu dáng nằm trong SCSS của màn hình.
    optionClassName: string;
    activeClassName: string;
}

// Nút "Xếp theo" mở danh sách bên dưới, chọn xong thì đóng. Kiểu khung ở shared/styles/_antd.scss.
function SortPopover({ options, value, onChange, optionClassName, activeClassName }: Props) {
    const [open, setOpen] = useState(false);
    const label = (options.find((option) => option.value === value) ?? options[0]).label;

    const content = options.map((option) => (
        <div
            key={option.value}
            className={`${optionClassName} ${value === option.value ? activeClassName : ""}`}
            onClick={() => {
                onChange(option.value);
                setOpen(false);
            }}
        >
            {value === option.value && <CheckOutlined style={{ marginRight: 8 }} />}
            {option.label}
        </div>
    ));

    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            trigger="click"
            placement="bottomLeft"
            content={content}
            classNames={{ root: "sort-popover" }}
        >
            <span>
                Xếp theo: {label} <DownOutlined />
            </span>
        </Popover>
    );
}

export default SortPopover;
