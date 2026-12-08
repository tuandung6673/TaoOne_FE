import { Table, TableColumnsType } from "antd";
import moment from 'moment';
import { BreadCrumb } from "primereact/breadcrumb";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import { InputText } from "primereact/inputtext";
import { OverlayPanel } from "primereact/overlaypanel";
import { Toast } from "primereact/toast";
import queryString from "query-string";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { newsApi } from "../api";
import { NewsDetail } from "../types";

const HOME_BREADCRUMB = { icon: "pi pi-home", url: "" };
const BREADCRUMB_ITEMS = [{ label: "Tin tức" }];

const NewsAdmin = () => {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const op = useRef<OverlayPanel>(null);
    const [newsParams, setNewsParams] = useState({
        filter: "",
        status: null,
        offSet: 0,
        pageSize: 10
    });
    const [newsList, setNewsList] = useState<NewsDetail[]>([]);
    const [selectedId, setSelectedId] = useState<string>();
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

    const optionsTemplate = useCallback((rowData: NewsDetail) => (
        <span
            className="flex justify-content-center"
            onClick={(e) => {
                op.current?.toggle(e);
                setSelectedId(rowData.id);
            }}
        >
            <i className="pi pi-ellipsis-v"></i>
        </span>
    ), []);

    const deleteNews = useCallback(async () => {
        try {
            const response = await newsApi.deleteNews(selectedId || "");
            if (response.status === "success") {
                toast.current?.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 2000,
                });
                fetchNews(newsParams);
            } else {
                toast.current?.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: "Không thành công !",
                    life: 2000,
                });
            }
        } catch (err) {
            toast.current?.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [selectedId, newsParams, fetchNews]);

    const showStatusTemplate = useCallback((product: NewsDetail) => (
        <Checkbox checked={String(product.status) === "1"}></Checkbox>
    ), []);

    const confirmDelete = useCallback(() => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: "pi pi-info-circle",
            acceptClassName: "p-button-danger",
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: deleteNews,
        });
    }, [deleteNews]);

    const viewDetail = useCallback(() => {
        navigate(`/admin/news/${selectedId}`);
    }, [navigate, selectedId]);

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

    const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            searchHandler();
        }
    }, [searchHandler]);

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
        { key: "options", render: (_, row) => optionsTemplate(row) }
    ];

    return (
        <>
            <Toast ref={toast} />
            <ConfirmDialog />
            <div className="wrapper">
                <div className="header">
                    <BreadCrumb model={BREADCRUMB_ITEMS} home={HOME_BREADCRUMB} />
                    <div className="grid">
                        <div className="col-6 header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                Tin tức
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <div className="search-btn flex">
                                <InputText
                                    placeholder="Nhập nội dung tìm kiếm"
                                    value={searchValue}
                                    onKeyDown={handleKeyDown}
                                    onChange={(e) =>
                                        setSearchValue(e.target.value)
                                    }
                                />
                                <Button
                                    onClick={searchHandler}
                                    icon="pi pi-search"
                                />
                            </div>
                            <div className="add-btn">
                                <Button
                                    onClick={handleAddBanner}
                                    label="Thêm mới"
                                    icon="pi pi-plus"
                                />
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
            <OverlayPanel ref={op}>
                <div className="sort_option" onClick={viewDetail}>
                    <span className="mr-2">
                        <i className="pi pi-pencil"></i>
                    </span>
                    Chỉnh sửa
                </div>
                <div className="sort_option" onClick={confirmDelete}>
                    <span className="mr-2">
                        <i className="pi pi-trash text-red-500"></i>
                    </span>
                    Xóa
                </div>
            </OverlayPanel>
        </>
    );
}

export default NewsAdmin;
