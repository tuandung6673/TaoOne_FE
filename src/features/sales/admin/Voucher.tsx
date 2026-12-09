import { Button, Select, Switch, Table, TableColumnsType, Tag } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AllRouteType, ROLE } from "../../../core/routing/routes";
import { VoucherListItem } from "../types";
import { salesApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { formatCurrency, formatDate } from "../../../shared/utils/format";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import SearchBox from "../../../shared/ui/SearchBox";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./Voucher.scss";

const BREADCRUMB_ITEMS = [{ label: "Voucher" }];

// Select của antd không nhận giá trị null, nên "Tất cả" dùng giá trị riêng rồi đổi về null.
const ALL = "all";

const STATUS_OPTIONS = [
    { label: "Tất cả trạng thái", value: ALL },
    { label: "Đang hoạt động", value: 1 },
    { label: "Ngừng hoạt động", value: 0 }
];

const formatDiscountValue = (rowData: VoucherListItem) =>
    rowData.discount_type === "percent"
        ? `${rowData.discount_value}%`
        : formatCurrency(rowData.discount_value);

const discountTypeTemplate = (rowData: VoucherListItem) => (
    <Tag className="app-tag" color={rowData.discount_type === "percent" ? "#0ea5e9" : "#f59e0b"}>
        {rowData.discount_type === "percent" ? "% Phần trăm" : "Số tiền"}
    </Tag>
);

const effectiveTimeTemplate = (rowData: VoucherListItem) =>
    `${formatDate(rowData.start_date)} - ${formatDate(rowData.end_date)}`;

const usageTemplate = (rowData: VoucherListItem) =>
    `${rowData.used_count ?? 0}/${rowData.usage_limit ?? "Không giới hạn"}`;

function Voucher() {
    const navigate = useNavigate();
    const toast = useToast();
    const confirmDialog = useConfirm();

    const [list, setList] = useState<VoucherListItem[]>([]);
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(20);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<number | null>(null);

    const fetchList = useCallback(async () => {
        setLoading(true);
        try {
            const queryParams = queryString.stringify({
                filter: search,
                status,
                offSet: first,
                pageSize: rows
            });
            const res = await salesApi.getVoucherList(queryParams);
            const data = res?.data?.data ?? res?.data ?? res ?? [];
            const total = res?.data?.recordsTotal ?? 0;
            setRecordsTotal(total);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            setFirst(clampOffset(first, rows, total));
            setList(Array.isArray(data) ? data : []);
        } catch (err) {
            setList([]);
        } finally {
            setLoading(false);
        }
    }, [search, status, first, rows]);

    useEffect(() => {
        fetchList();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [first, rows, search, status]);

    const searchHandler = useCallback(() => {
        setFirst(0);
        setSearch(searchInput.trim());
    }, [searchInput]);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        setFirst(pageToOffset(page, pageSize, rows));
        setRows(pageSize);
    }, [rows]);

    const handleStatusFilterChange = useCallback((value: number | string) => {
        setFirst(0);
        setStatus(value === ALL ? null : Number(value));
    }, []);

    const handleAdd = useCallback(() => {
        navigate(`${ROLE.admin}/${AllRouteType.voucher}/them-moi`);
    }, [navigate]);

    const handleEdit = useCallback((rowData: VoucherListItem) => {
        navigate(`${ROLE.admin}/${AllRouteType.voucher}/${rowData.id}`);
    }, [navigate]);

    const handleToggleStatus = useCallback(async (rowData: VoucherListItem) => {
        try {
            const detail = await salesApi.getVoucherDetail(rowData.id);
            const fullData = detail?.data ?? detail;
            const payload = { ...fullData, status: rowData.status === 1 ? 0 : 1 };
            const response = await salesApi.postVoucher(payload);
            if (response?.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: "Cập nhật trạng thái thành công",
                    life: 2000
                });
                fetchList();
            } else {
                throw new Error("update failed");
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể cập nhật trạng thái. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [fetchList, toast]);

    const handleDelete = useCallback(async (id: string) => {
        try {
            const response = await salesApi.deleteVoucher(id);
            if (response?.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: "Xóa voucher thành công",
                    life: 2000
                });
                fetchList();
            } else {
                throw new Error("delete failed");
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể xóa voucher. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [fetchList, toast]);

    const confirmDelete = useCallback((rowData: VoucherListItem) => {
        confirmDialog({
            header: "Xác nhận",
            message: `Bạn muốn xóa voucher "${rowData.code}" không?`,
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => handleDelete(rowData.id)
        });
    }, [confirmDialog, handleDelete]);

    const statusTemplate = useCallback((rowData: VoucherListItem) => (
        <Switch checked={rowData.status === 1} onChange={() => handleToggleStatus(rowData)} />
    ), [handleToggleStatus]);

    const actionTemplate = useCallback((rowData: VoucherListItem) => (
        <div className="flex gap-2">
            <Button
                type="text"
                block
                className="table-action table-action-primary"
                icon={<EditOutlined />}
                aria-label="Chỉnh sửa"
                onClick={() => handleEdit(rowData)}
            />
            <Button
                type="text"
                danger
                block
                className="table-action"
                icon={<DeleteOutlined />}
                aria-label="Xóa"
                onClick={() => confirmDelete(rowData)}
            />
        </div>
    ), [handleEdit, confirmDelete]);

    const columns: TableColumnsType<VoucherListItem> = [
        { title: "Code", dataIndex: "code", render: clampText },
        { title: "Tên voucher", dataIndex: "name", render: clampText },
        { title: "Loại giảm", render: (_, row) => discountTypeTemplate(row) },
        { title: "Giá trị", render: (_, row) => formatDiscountValue(row), className: "white-space-nowrap" },
        { title: "Thời gian hiệu lực", render: (_, row) => effectiveTimeTemplate(row), className: "white-space-nowrap" },
        { title: "Đã dùng/Giới hạn", render: (_, row) => usageTemplate(row) },
        { title: "Trạng thái", render: (_, row) => statusTemplate(row) },
        { title: "Hành động", render: (_, row) => actionTemplate(row), width: "8rem" }
    ];

    return (
        <div className="wrapper voucher-admin">
            <div className="header">
                <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Voucher</div>
                    </div>
                    <div className="col-6 header-right flex align-items-center justify-content-end gap-2">
                        <SearchBox
                            placeholder="Nhập tên hoặc mã voucher"
                            value={searchInput}
                            onChange={setSearchInput}
                            onSearch={searchHandler}
                        />
                        <Select
                            className="header-select"
                            value={status ?? undefined}
                            options={STATUS_OPTIONS}
                            onChange={handleStatusFilterChange}
                            placeholder="Trạng thái"
                            popupMatchSelectWidth={false}
                        />
                        <Button type="primary" block className="wrap-label" icon={<PlusOutlined />} onClick={handleAdd}>Thêm mới</Button>
                    </div>
                </div>
            </div>

            <div className="card">
                <Table
                    scroll={{ x: "max-content" }}
                    rowKey="id"
                    columns={columns}
                    dataSource={list}
                    loading={loading}
                    pagination={{
                        current: offsetToPage(first, rows),
                        pageSize: rows,
                        total: recordsTotal,
                        showSizeChanger: true,
                        pageSizeOptions: [10, 20, 50],
                        showTotal: (total) => `Tổng số ${total} voucher`,
                        onChange: onPageChange
                    }}
                />
            </div>
        </div>
    );
}

export default Voucher;
