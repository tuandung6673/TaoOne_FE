import { Outlet } from "react-router"
import AdminHeader from "./AdminHeader"

function AdminLayout() {
    return (
        <div>
            <AdminHeader></AdminHeader>
            <Outlet></Outlet>
        </div>
    )
}

export default AdminLayout