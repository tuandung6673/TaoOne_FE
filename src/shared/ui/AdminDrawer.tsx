import { CloseOutlined } from "@ant-design/icons";
import { Button, Drawer } from "antd";
import { ReactNode } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
}

// Khung nhập liệu trượt từ bên phải, rộng nửa màn hình, nút đóng ở góc trên.
function AdminDrawer({ open, onClose, children }: Props) {
    return (
        <Drawer
            open={open}
            onClose={onClose}
            placement="right"
            width="50%"
            closable={false}
            destroyOnHidden
            styles={{ body: { padding: "1.25rem" } }}
        >
            <div className="flex justify-content-end">
                <Button
                    color="default"
                    variant="text"
                    shape="circle"
                    icon={<CloseOutlined />}
                    aria-label="Đóng"
                    onClick={onClose}
                />
            </div>
            {children}
        </Drawer>
    );
}

export default AdminDrawer;
