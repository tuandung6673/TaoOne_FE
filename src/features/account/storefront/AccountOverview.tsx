import { IdcardOutlined } from "@ant-design/icons";
import { useAuth } from "../../../core/auth/useAuth";

function AccountOverview() {
    const { username } = useAuth();

    return (
        <div className="account-placeholder">
            <IdcardOutlined />
            <h2>Xin chào, {username}</h2>
            <p>Chọn một chức năng ở menu bên trái để tiếp tục.</p>
        </div>
    );
}

export default AccountOverview;
