import { Button, Rate, Select, Switch, Table, TableColumnsType } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { ProductCommentItem } from "../types";
import { reviewsApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { DeleteOutlined, InfoCircleOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import SearchBox from "../../../shared/ui/SearchBox";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./ProductCommentAdmin.scss";

const BREADCRUMB_ITEMS = [{ label: "Bình luận" }];

const STATUS_OPTIONS = [
    { label: "Tất cả trạng thái", value: -1 },
    { label: "Đang hiển thị", value: 1 },
    { label: "Đã ẩn", value: 0 }
];

const formatDate = (value: string) => {
    const d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleString("vi-VN");
};

const contentTemplate = (rowData: ProductCommentItem) => clampText(rowData.content);

const productNameTemplate = (rowData: ProductCommentItem) => (
    <div className="comment-product-cell">{clampText(rowData.product_name || "—")}</div>
);

const ratingTemplate = (rowData: ProductCommentItem) => (
    <Rate
        disabled
        value={rowData.rating}
        character={({ index = 0 }) => (index < rowData.rating ? <StarFilled /> : <StarOutlined />)}
    />
);

const dateTemplate = (rowData: ProductCommentItem) => formatDate(rowData.created_at);

function ProductCommentAdmin() {
    const toast = useToast();
    const confirmDialog = useConfirm();

    const [list, setList] = useState<ProductCommentItem[]>([]);
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(20);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<number>(-1);

    const fetchList = useCallback(async () => {
        setLoading(true);
        try {
            const queryParams = queryString.stringify({
                filter: search,
                status,
                offSet: first,
                pageSize: rows
            });
            const res = await reviewsApi.getCommentList(queryParams);
            setList(res?.data?.data ?? []);
            const total = res?.data?.recordsTotal ?? 0;
            setRecordsTotal(total);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            setFirst(clampOffset(first, rows, total));
        } catch (err) {
            setList([]);
        } finally {
            setLoading(false);
        }
    }, [search, status, first, rows]);

    useEffect(() => {
        fetchList();
    }, [fetchList]);

    const searchHandler = useCallback(() => {
        setFirst(0);
        setSearch(searchInput.trim());
    }, [searchInput]);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        setFirst(pageToOffset(page, pageSize, rows));
        setRows(pageSize);
    }, [rows]);

    const handleStatusFilterChange = useCallback((value: number) => {
        setFirst(0);
        setStatus(value);
    }, []);

    const handleToggleStatus = useCallback(async (rowData: ProductCommentItem) => {
        const nextStatus = rowData.status === 1 ? 0 : 1;
        try {
            const response = await reviewsApi.updateCommentStatus({ id: rowData.id, status: nextStatus });
            if (response?.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: nextStatus === 1 ? "Đã hiện bình luận" : "Đã ẩn bình luận",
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

    const handleDelete = useCallback(async (rowData: ProductCommentItem) => {
        try {
            const response = await reviewsApi.deleteComment(rowData.id);
            if (response?.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: "Đã xóa bình luận",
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
                detail: "Không thể xóa bình luận. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [fetchList, toast]);

    const confirmDelete = useCallback((rowData: ProductCommentItem) => {
        confirmDialog({
            header: "Xác nhận",
            message: `Bạn muốn xóa bình luận của "${rowData.name}" không?`,
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => handleDelete(rowData)
        });
    }, [confirmDialog, handleDelete]);

    const nameTemplate = useCallback((rowData: ProductCommentItem) => (
        <div className="comment-name-cell">
            <div className="comment-name cell-ellipsis" title={rowData.name}>{rowData.name}</div>
            <div className="comment-phone">{rowData.phone}</div>
        </div>
    ), []);

    const statusTemplate = useCallback((rowData: ProductCommentItem) => (
        <Switch checked={rowData.status === 1} onChange={() => handleToggleStatus(rowData)} />
    ), [handleToggleStatus]);

    const actionTemplate = useCallback((rowData: ProductCommentItem) => (
        <Button
            type="text"
            danger
            block
            className="table-action"
            icon={<DeleteOutlined />}
            aria-label="Xóa"
            onClick={() => confirmDelete(rowData)}
        />
    ), [confirmDelete]);

    const columns: TableColumnsType<ProductCommentItem> = [
        { title: "Khách hàng", render: (_, row) => nameTemplate(row), width: 180 },
        { title: "Sản phẩm", render: (_, row) => productNameTemplate(row), width: 200 },
        { title: "Đánh giá", render: (_, row) => ratingTemplate(row), width: "10rem" },
        { title: "Nội dung", render: (_, row) => contentTemplate(row), width: 300 },
        { title: "Thời gian", render: (_, row) => dateTemplate(row), width: "12rem" },
        { title: "Hiển thị", render: (_, row) => statusTemplate(row), width: "8rem" },
        { key: "actions", render: (_, row) => actionTemplate(row), width: "4rem" }
    ];

    return (
        <div className="wrapper comment-admin">
            <div className="header">
                <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Bình luận sản phẩm</div>
                    </div>
                    <div className="col-6 header-right flex align-items-center justify-content-end gap-2">
                        <SearchBox
                            placeholder="Nhập tên hoặc SĐT"
                            value={searchInput}
                            onChange={setSearchInput}
                            onSearch={searchHandler}
                        />
                        <Select
                            className="header-select"
                            value={status}
                            options={STATUS_OPTIONS}
                            onChange={handleStatusFilterChange}
                            placeholder="Trạng thái"
                            popupMatchSelectWidth={false}
                        />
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
                        showTotal: (total) => `Tổng số ${total} bình luận`,
                        onChange: onPageChange
                    }}
                />

            </div>
        </div>
    );
}

export default ProductCommentAdmin;
