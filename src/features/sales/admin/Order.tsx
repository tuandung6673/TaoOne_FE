import moment from "moment";
import { Select, Table, TableColumnsType } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { OrderProductItem, PaymentForm } from "../types";
import { salesApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { DeleteOutlined, InfoCircleOutlined } from "@ant-design/icons";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import FilterPopover from "../../../shared/ui/FilterPopover";
import RowActionMenu from "../../../shared/ui/RowActionMenu";
import SearchBox from "../../../shared/ui/SearchBox";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./Order.scss";

const BREADCRUMB_ITEMS = [{ label: "Đơn hàng" }];

const STATUS_OPTIONS = [
    { label: "Tất cả", value: -1 },
    { label: "0. Khởi tạo", value: 0 },
    { label: "1. Đã xác nhận", value: 1 },
    { label: "2. Hoàn thành", value: 2 },
    { label: "3. Trả lại", value: 3 },
    { label: "4. Hủy", value: 4 },
];

const ORDER_STATUS_LABELS: Record<number, string> = {
    0: "Khởi tạo",
    1: "Đã xác nhận",
    2: "Hoàn thành",
    3: "Trả lại",
    4: "Hủy",
};

// Các trạng thái chọn được trong menu thao tác của một đơn.
const NEXT_STATUSES = [1, 2, 3, 4];

const PAYMENT_METHOD_LABELS: Record<number, string> = {
    0: "Chuyển khoản ngân hàng",
    1: "Kiểm tra thanh toán",
    2: "Trả tiền mặt khi nhận hàng",
};

function Order() {
    const [selectStatus, setSelectStatus] = useState<number | null>(null);
    const [filterOpen, setFilterOpen] = useState(false);
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [searchValue, setSearchValue] = useState("");
    const [orderList, setOrderList] = useState<PaymentForm[]>([]);
    const [orderParams, setOrderParams] = useState({
        filter: "",
        status: -1,
        offSet: 0,
        pageSize: 10,
    });
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(10);
    const [expandedKeys, setExpandedKeys] = useState<readonly React.Key[]>([]);

    const goToOffset = useCallback((offset: number, pageSize: number) => {
        setRows(pageSize);
        setFirst(offset);
        setOrderParams((prevParams) => ({
            ...prevParams,
            offSet: offset,
            pageSize,
        }));
    }, []);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        goToOffset(pageToOffset(page, pageSize, rows), pageSize);
    }, [rows, goToOffset]);

    const fetchOrder = useCallback(async (params: typeof orderParams) => {
        try {
            const queryParams = queryString.stringify(params);
            const response = await salesApi.getPaymentList(queryParams);
            setOrderList(response.data.data);
            setRecordsTotal(response.data.recordsTotal);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            const offset = clampOffset(params.offSet, params.pageSize, response.data.recordsTotal);
            if (offset !== params.offSet) goToOffset(offset, params.pageSize);
        } catch (err) {
            console.error(err);
        }
    }, [goToOffset]);

    useEffect(() => {
        fetchOrder(orderParams);
    }, [orderParams, fetchOrder]);

    const changeCtgHanlder = useCallback((value: number) => {
        setSelectStatus(value);
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setOrderParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            status: (value ? value : "0") as number,
        }));
        setFilterOpen(false);
    }, []);

    const searchHandler = useCallback(() => {
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setOrderParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            filter: searchValue,
        }));
    }, [searchValue]);

    const statusTemplate = useCallback((product: PaymentForm) => {
        const label = product.status !== undefined ? ORDER_STATUS_LABELS[product.status] : undefined;
        if (!label) return null;
        return <div className={`status status-${product.status}`}>{label}</div>;
    }, []);

    const methodTemplate = useCallback((product: PaymentForm) => {
        const label = PAYMENT_METHOD_LABELS[Number(product.payment_method)];
        return label ? <div>{label}</div> : null;
    }, []);

    const dateTemplate = useCallback((product: PaymentForm) => {
        return moment(product.date).format("DD/MM/YYYY");
    }, []);

    const priceFormatTemplate = useCallback((value: number) => (
        <span className="total-bill ">
            {value.toLocaleString("vi-VN")}
        </span>
    ), []);

    const acceptDeleteOrder = useCallback(async (id?: string) => {
        try {
            const deleteCtg = await salesApi.deletePayment(id || "");
            if (deleteCtg.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 3000,
                });
                fetchOrder(orderParams);
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: deleteCtg.message || "Không thành công !",
                    life: 3000,
                });
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [toast, fetchOrder, orderParams]);

    const confirmDelete = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => acceptDeleteOrder(id),
        });
    }, [acceptDeleteOrder, confirmDialog]);

    const changeOrderStatus = useCallback(async (id: string | undefined, newStatus: number) => {
        const data = {
            id,
            status: newStatus,
        };
        try {
            const response = await salesApi.updatePaymentStatus(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: "Cập nhật trạng thái thành công !",
                });
                fetchOrder(orderParams);
            }
        } catch (error) {
            console.log(error);
        }
    }, [toast, fetchOrder, orderParams]);

    const imageBodyTemplate = useCallback((product: OrderProductItem) => (
        <img
            src={product.img}
            alt={product.img}
            style={{ objectFit: "contain" }}
            className="w-3rem h-3rem shadow-2 border-round"
        />
    ), []);

    const rowExpansionTemplate = useCallback((data: PaymentForm) => (
        <Table
            scroll={{ x: "max-content" }}
            rowKey={(item) => `${item.product_id}-${item.size}`}
            dataSource={data.products}
            pagination={false}
            columns={[
                { title: "Hình ảnh", render: (_, item: OrderProductItem) => imageBodyTemplate(item), width: "11rem" },
                { title: "Sản phẩm", dataIndex: "product_name", render: clampText, width: 320 },
                { title: "Phiên bản", dataIndex: "size", render: clampText, width: 180 },
                { title: "Số lượng", dataIndex: "quantity", render: clampText, width: 200 },
                { title: "Đơn giá", render: (_, item: OrderProductItem) => priceFormatTemplate(item.salePrice) }
            ]}
        />
    ), [imageBodyTemplate, priceFormatTemplate]);

    const allowExpansion = useCallback((rowData: PaymentForm) => {
        return (rowData.products?.length || 0) > 0;
    }, []);

    const columns: TableColumnsType<PaymentForm> = [
        { title: "Số ĐT", dataIndex: "phone", render: clampText, width: 120, fixed: "left" },
        { title: "Tổng HĐ", render: (_, row) => priceFormatTemplate(row.total_bill ?? 0), width: 100, fixed: "left" },
        { title: "Tên KH", dataIndex: "name", render: clampText, width: 200 },
        { title: "Địa chỉ", dataIndex: "address", render: clampText, width: 320 },
        { title: "T.Phố", dataIndex: "tp", render: clampText, width: 180 },
        { title: "Q.Huyện", dataIndex: "qh", render: clampText, width: 180 },
        { title: "P.Xã", dataIndex: "px", render: clampText, width: 180 },
        { title: "Ngày đặt", render: (_, row) => dateTemplate(row), width: 140 },
        { title: "Thanh toán", render: (_, row) => clampText(methodTemplate(row)), width: 200 },
        { title: "Ghi chú", dataIndex: "note", render: clampText, width: 320 },
        { title: "Trạng thái", render: (_, row) => statusTemplate(row), width: 140, fixed: "right" },
        {
            key: "options",
            width: 60,
            fixed: "right",
            render: (_, row) => (
                <RowActionMenu
                    actions={[
                        ...NEXT_STATUSES.map((status) => ({
                            key: status,
                            icon: <i style={{ color: "#007bff" }}>{status}</i>,
                            label: ORDER_STATUS_LABELS[status],
                            onClick: () => changeOrderStatus(row.id, status)
                        })),
                        { key: "delete", icon: <DeleteOutlined className="text-red-500" />, label: "Xóa", onClick: () => confirmDelete(row.id) }
                    ]}
                />
            )
        }
    ];

    return (
        <>
            <div className="order-wrapper">
                <div className="header">
                    <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                    <div className="grid">
                        <div className="col-6 header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                Đơn hàng
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <SearchBox
                                placeholder="Nhập SĐT hoặc Tên KH"
                                value={searchValue}
                                onChange={setSearchValue}
                                onSearch={searchHandler}
                            />
                            <FilterPopover open={filterOpen} onOpenChange={setFilterOpen}>
                                <div className="pb-1">Trạng thái</div>
                                <Select
                                    value={selectStatus ?? undefined}
                                    onChange={changeCtgHanlder}
                                    options={STATUS_OPTIONS}
                                    placeholder="Lựa chọn"
                                    className="w-full"
                                />
                            </FilterPopover>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={orderList}
                        scroll={{ x: "max-content", y: "calc(70vh - 56px)" }}
                        expandable={{
                            expandedRowKeys: expandedKeys,
                            onExpandedRowsChange: setExpandedKeys,
                            expandedRowRender: rowExpansionTemplate,
                            rowExpandable: allowExpansion,
                            columnWidth: "5rem",
                            fixed: "left"
                        }}
                        pagination={{
                            current: offsetToPage(first, rows),
                            pageSize: rows,
                            total: recordsTotal,
                            showSizeChanger: true,
                            pageSizeOptions: [10, 20, 30],
                            showTotal: (total) => `Tổng số ${total} bản ghi`,
                            onChange: onPageChange
                        }}
                    />
                </div>
            </div>
        </>
    );
}

export default Order;
