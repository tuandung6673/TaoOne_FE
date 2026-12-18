import { accountApi } from "../../features/account";
import { catalogApi } from "../../features/catalog";
import { Payment } from "../../features/sales";

// Trang thanh toán cần thông tin sản phẩm (catalog) và sổ địa chỉ (account).
function PaymentPage() {
    return (
        <Payment
            getProductDetail={catalogApi.getProductDetail}
            getAddressList={accountApi.getAddressList}
        />
    );
}

export default PaymentPage;
