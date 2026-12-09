import { MoreOutlined } from "@ant-design/icons";
import { Popover } from "antd";
import { Key, ReactNode, useState } from "react";

export interface RowAction {
    key: Key;
    icon: ReactNode;
    label: string;
    onClick: () => void;
}

// Nút ba chấm ở cuối dòng bảng, mở danh sách thao tác của đúng dòng đó.
function RowActionMenu({ actions }: { actions: RowAction[] }) {
    const [open, setOpen] = useState(false);

    return (
        <Popover
            trigger="click"
            placement="bottomRight"
            open={open}
            onOpenChange={setOpen}
            styles={{ body: { padding: "10px 0" } }}
            content={actions.map((action) => (
                <div
                    key={action.key}
                    className="sort_option"
                    onClick={() => {
                        setOpen(false);
                        action.onClick();
                    }}
                >
                    <span className="mr-2">{action.icon}</span>
                    {action.label}
                </div>
            ))}
        >
            <span className="row-action-trigger flex justify-content-center">
                <MoreOutlined />
            </span>
        </Popover>
    );
}

export default RowActionMenu;
