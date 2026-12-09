import { useLocation } from "react-router-dom"
import { Outlet } from "react-router"
import { App as AntApp, ConfigProvider } from "antd"
import AdminHeader from "./AdminHeader"
import { adminTheme } from "../../theme"

function AdminLayout() {
    const location = useLocation()

    return (
        <ConfigProvider theme={adminTheme}>
            <AntApp component={false}>
                <div>
                    <AdminHeader></AdminHeader>
                    {/* Mỗi lần chuyển trang, màn hình được dựng mới (bộ lọc, ô tìm kiếm về ban đầu),
                        kể cả giữa hai danh mục sản phẩm dùng chung một component. */}
                    <div key={location.key}>
                        <Outlet></Outlet>
                    </div>
                </div>
            </AntApp>
        </ConfigProvider>
    )
}

export default AdminLayout
