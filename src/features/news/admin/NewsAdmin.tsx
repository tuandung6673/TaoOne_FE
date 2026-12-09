import { Button, Checkbox, Table, TableColumnsType } from "antd";
import moment from 'moment';
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { newsApi } from "../api";
import { NewsDetail } from "../types";
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import RowActionMenu from "../../../shared/ui/RowActionMenu";
import SearchBox from "../../../shared/ui/SearchBox";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";

const BREADCRUMB_ITEMS = [{ label: "Tin tức" }];

const NewsAdmin = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [newsParams, setNewsParams] = useState({
        filter: "",
        status: null,
        offSet: 0,
        pageSize: 10
    });
    const [newsList, setNewsList] = useState<NewsDetail[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(10);

    const goToOffset = useCallback((offset: number, pageSize: number) => {
        setRows(pageSize);
        setFirst(offset);
        setNewsParams((prevParams) => ({
            ...prevParams,
            offSet: offset,
            pageSize,
        }));
    }, []);

    const fetchNews = useCallback(async (params: typeof newsParams) => {
        try {
            const queryParams = queryString.stringify(params);
            const response = await newsApi.getNewsList(queryParams);
            setRecordsTotal(response.data.recordsTotal);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            const offset = clampOffset(params.offSet, params.pageSize, response.data.recordsTotal);
            if (offset !== params.offSet) goToOffset(offset, params.pageSize);
            setNewsList(response.data.data);
        } catch (err) {
            console.error(err);
        }
    }, [goToOffset]);

    useEffect(() => {
        fetchNews(newsParams);
    }, [newsParams, fetchNews]);

    const imageBodyTemplate = useCallback((product: NewsDetail) => (
        <img
            src={product.thumbnailUrl}
            alt={product.thumbnailUrl}
            style={{ objectFit: "cover" }}
            className="w-9rem h-4rem shadow-2 border-round"
        />
    ), []);

    const deleteNews = useCallback(async (id?: string) => {
        try {
            const response = await newsApi.deleteNews(id || "");
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 2000,
                });
                fetchNews(newsParams);
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: "Không thành công !",
                    life: 2000,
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
    }, [toast, fetchNews, newsParams]);

    const showStatusTemplate = useCallback((product: NewsDetail) => (
        <Checkbox checked={String(product.status) === "1"} />
    ), []);

    const confirmDelete = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => deleteNews(id),
        });
    }, [confirmDialog, deleteNews]);

    const viewDetail = useCallback((id?: string) => {
        navigate(`/admin/news/${id}`);
    }, [navigate]);

    const handleAddBanner = useCallback(() => {
        const currentPath = window.location.pathname;
        navigate(`${currentPath}/them-moi`);
    }, [navigate]);

    const searchHandler = useCallback(() => {
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setNewsParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            filter: searchValue,
        }));
    }, [searchValue]);

    const dateBodyTemplate = useCallback((rowData: NewsDetail, field: 'publishedAt' | 'updatedAt') => {
        const value = rowData?.[field];
        if (!value) return '';
        return moment(value).format('DD/MM/YYYY hh:mm:ss');
    }, []);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        goToOffset(pageToOffset(page, pageSize, rows), pageSize);
    }, [rows, goToOffset]);

    const columns: TableColumnsType<NewsDetail> = [
        { title: "Thumbnail", render: (_, row) => imageBodyTemplate(row) },
        { title: "Tiêu đề", dataIndex: "title", render: clampText },
        { title: "Slug", dataIndex: "slug", render: clampText },
        { title: "Ngày đăng", render: (sth, row) => dateBodyTemplate(row, "publishedAt") },
        { title: "Ngày cập nhật", render: (sth, row) => dateBodyTemplate(row, "updatedAt") },
        { title: "Hiển thị", render: (_, row) => showStatusTemplate(row) },
        {
            key: "options",
            render: (_, row) => (
                <RowActionMenu
                    actions={[
                        { key: "edit", icon: <EditOutlined />, label: "Chỉnh sửa", onClick: () => viewDetail(row.id) },
                        { key: "delete", icon: <DeleteOutlined className="text-red-500" />, label: "Xóa", onClick: () => confirmDelete(row.id) }
                    ]}
                />
            )
        }
    ];

    return (
        <>
            <div className="wrapper">
                <div className="header">
                    <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                    <div className="grid">
                        <div className="col-6 header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                Tin tức
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <SearchBox
                                placeholder="Nhập nội dung tìm kiếm"
                                value={searchValue}
                                onChange={setSearchValue}
                                onSearch={searchHandler}
                            />
                            <div className="add-btn">
                                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddBanner}>
                                    Thêm mới
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div>
                        <Table
                            scroll={{ x: "max-content" }}
                            rowKey="id"
                            columns={columns}
                            dataSource={newsList}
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
            </div>
        </>
    );
}

export default NewsAdmin;
