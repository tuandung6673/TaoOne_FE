import { catalogApi } from "../../features/catalog";
import { VoucherDetail } from "../../features/sales";

// Phạm vi áp dụng voucher dùng danh mục sản phẩm của catalog.
function VoucherDetailPage() {
    return (
        <VoucherDetail
            getCategoryList={catalogApi.getCategoryList}
            getCategoryDetailList={catalogApi.getCategoryDetailList}
        />
    );
}

export default VoucherDetailPage;
