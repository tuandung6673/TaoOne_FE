import {
    EnvironmentOutlined,
    LockOutlined,
    LogoutOutlined,
    ShoppingOutlined,
    UserOutlined,
} from "@ant-design/icons";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ACCOUNT_ROUTE } from "../../../core/routing/routes";
import { USER_ROLE } from "../../../core/auth/types";
import { useAuth } from "../../../core/auth/useAuth";
import "./AccountLayout.scss";

const MENU_ITEMS = [
    { path: ACCOUNT_ROUTE.changePassword, label: "Đổi mật khẩu", icon: <LockOutlined /> },
    { path: ACCOUNT_ROUTE.purchaseHistory, label: "Lịch sử mua hàng", icon: <ShoppingOutlined /> },
    { path: ACCOUNT_ROUTE.addressBook, label: "Sổ địa chỉ", icon: <EnvironmentOutlined /> },
];

function AccountLayout() {
    const { username, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <div className="account-page">
            <aside className="account-sidebar">
                <div className="account-profile">
                    <div className="account-avatar">
                        <UserOutlined />
                    </div>
                    <div className="account-profile-name">{username}</div>
                    <div className="account-profile-role">
                        {role === USER_ROLE.admin ? "Quản trị viên" : "Khách hàng"}
                    </div>
                </div>
                <nav className="account-menu">
                    {MENU_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `account-menu-item ${isActive ? "account-menu-item-active" : ""}`
                            }
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
                <button className="account-logout" onClick={handleLogout}>
                    <LogoutOutlined />
                    Đăng xuất
                </button>
            </aside>
            <div className="account-content">
                <Outlet />
            </div>
        </div>
    );
}

export default AccountLayout;
