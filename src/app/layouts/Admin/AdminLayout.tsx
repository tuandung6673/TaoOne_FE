import { Outlet } from "react-router"
import { ConfigProvider } from "antd"
import AdminHeader from "./AdminHeader"
import { adminTheme } from "../../theme"

function AdminLayout() {
    return (
        <ConfigProvider theme={adminTheme}>
            <div>
                <AdminHeader></AdminHeader>
                <Outlet></Outlet>
            </div>
        </ConfigProvider>
    )
}

export default AdminLayout