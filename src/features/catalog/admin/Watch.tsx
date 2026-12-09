import { Button, Checkbox, Select, Table, TableColumnsType } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AllRouteType } from "../../../core/routing/routes";
import { DropdownInterface, ItemDetail } from "../types";
import { catalogApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import FilterPopover from "../../../shared/ui/FilterPopover";
import RowActionMenu from "../../../shared/ui/RowActionMenu";
import SearchBox from "../../../shared/ui/SearchBox";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./Watch.scss";

const CATEGORY_LABELS: Record<string, string> = {
    [AllRouteType.watch]: "Apple Watch",
    [AllRouteType.ipad]: "iPad",
    [AllRouteType.macbook]: "Macbook",
    [AllRouteType.airpods]: "Airpod",
    [AllRouteType.accessories]: "Accessories",
};

const STATUS_OPTIONS = [
    { label: "Tất cả", value: -1 },
    { label: "Hiển thị", value: 1 },
    { label: "Ẩn", value: 0 }
];

function Watch() {
    const navigate = useNavigate();
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [filterOpen, setFilterOpen] = useState(false);
    const { categoryName } = useParams<{ categoryName?: string }>();
    const [slideParams, setSlideParams] = useState({
        category_code: "",
        category_detail_id: "",
        filter: "",
        offSet: 0,
        pageSize: 50,
        status: -1,
    });
    const [searchValue, setSearchValue] = useState("");
    const [watchList, setWatchList] = useState<ItemDetail[]>([]);
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(50);
    const [selectCtg, setSelectCtg] = useState<string | null>(null);
    const [listCtg, setListCtg] = useState<DropdownInterface[]>([]);
    const [selectStatus, setSelectStatus] = useState<number | null>(null);

    const breadcrumbLabel = categoryName ? (CATEGORY_LABELS[categoryName] ?? "Accessories") : "";
    const items = useMemo(
        () => [{ label: "Sản phẩm" }, { label: breadcrumbLabel }],
        [breadcrumbLabel]
    );

    const goToOffset = useCallback((offset: number, pageSize: number) => {
        setRows(pageSize);
        setFirst(offset);
        setSlideParams((prevParams) => ({
            ...prevParams,
            offSet: offset,
            pageSize,
        }));
    }, []);

    const fetchWatch = useCallback(async (params: typeof slideParams) => {
        try {
            const queryParams = queryString.stringify(params);
            const response = await catalogApi.getProductList(queryParams);
            setRecordsTotal(response.data.recordsTotal);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            const offset = clampOffset(params.offSet, params.pageSize, response.data.recordsTotal);
            if (offset !== params.offSet) goToOffset(offset, params.pageSize);
            setWatchList(response.data.data);
        } catch (err) {
            console.error(err);
        }
    }, [goToOffset]);

    useEffect(() => {
        if (!categoryName) return;

        setFirst(0);
        setSlideParams((prevParams) => ({
            ...prevParams,
            category_code: categoryName,
            offSet: 0,
        }));

        const fetchCategoryDetail = async () => {
            try {
                const queryParams = queryString.stringify({
                    category_code: categoryName,
                });
                const ctgDetailList = await catalogApi.getCategoryDetailList(
                    queryParams
                );
                setListCtg(
                    ctgDetailList.data.data.map((item: any) => ({
                        label: item.name,
                        value: item.id,
                    }))
                );
            } catch (err) {
                console.error(err);
            }
        };

        fetchCategoryDetail();
    }, [categoryName]);

    useEffect(() => {
        if (slideParams.category_code) fetchWatch(slideParams);
    }, [slideParams, rows, first, fetchWatch]);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        goToOffset(pageToOffset(page, pageSize, rows), pageSize);
    }, [rows, goToOffset]);

    const imageBodyTemplate = useCallback((product: ItemDetail) => (
        <img
            src={product.img}
            alt={product.img}
            className="w-3rem shadow-2 border-round"
        />
    ), []);

    const priceFormatTemplate = useCallback((rowData: ItemDetail, type: "price" | "salePrice") => {
        if (type === "price") {
            return (
                <span className="opacity-90 line-through">
                    {rowData.price.toLocaleString("vi-VN")}
                </span>
            );
        }
        return (
            <span className="font-semibold">
                {rowData.salePrice.toLocaleString("vi-VN")}
            </span>
        );
    }, []);

    const showStatusTemplate = useCallback((product: ItemDetail) => (
        <Checkbox checked={String(product.status) === "1"} />
    ), []);

    const searchHandler = useCallback(() => {
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setSlideParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            filter: searchValue,
        }));
    }, [searchValue]);

    const changeStatusHanlder = useCallback((value: number) => {
        setSelectStatus(value);
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setSlideParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            status: value,
        }));
        setFilterOpen(false);
    }, []);

    const changeCtgHanlder = useCallback((value?: string) => {
        setSelectCtg(value ?? null);
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setSlideParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            category_detail_id: value ? value : "",
        }));
        setFilterOpen(false);
    }, []);

    const deleteProduct = useCallback(async (id?: string) => {
        try {
            const response = await catalogApi.deleteProduct(id || "");
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 2000,
                });
                fetchWatch(slideParams);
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
    }, [toast, fetchWatch, slideParams]);

    const confirmDelete = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => deleteProduct(id),
        });
    }, [confirmDialog, deleteProduct]);

    const handleAdd = useCallback(() => {
        const currentPath = window.location.pathname;
        navigate(`${currentPath}/them-moi`);
    }, [navigate]);

    const handleEdit = useCallback((id?: string) => {
        const currentPath = window.location.pathname;
        navigate(`${currentPath}/${id}`);
    }, [navigate]);

    const columns: TableColumnsType<ItemDetail> = [
        { title: "Hình ảnh", render: (_, row) => imageBodyTemplate(row) },
        { title: "Tên", dataIndex: "name", render: clampText },
        { title: "Loại chi tiết", dataIndex: "category_detail_name", render: clampText },
        { title: "Phiên bản", dataIndex: "size", render: clampText },
        { title: "Giá bán", render: (_, row) => priceFormatTemplate(row, "salePrice") },
        { title: "Giá niêm yết", render: (_, row) => priceFormatTemplate(row, "price") },
        { title: "Hiển thị", render: (_, row) => showStatusTemplate(row) },
        {
            title: "Tùy chọn",
            render: (_, row) => (
                <RowActionMenu
                    actions={[
                        { key: "edit", icon: <EditOutlined />, label: "Chỉnh sửa", onClick: () => handleEdit(row.id) },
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
                    <AppBreadcrumb items={items} />
                    <div className="grid">
                        <div className="col-6 header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                {items[1]?.label}
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <SearchBox
                                placeholder="Nhập nội dung tìm kiếm"
                                value={searchValue}
                                onChange={setSearchValue}
                                onSearch={searchHandler}
                            />
                            <FilterPopover open={filterOpen} onOpenChange={setFilterOpen}>
                                <div className="pb-1">
                                    Loại chi tiết
                                </div>
                                <Select
                                    value={selectCtg ?? undefined}
                                    onChange={changeCtgHanlder}
                                    options={listCtg}
                                    allowClear
                                    placeholder="Lựa chọn"
                                    className="w-full"
                                />
                                <div className="pt-3 pb-1">Trạng thái</div>
                                <Select
                                    value={selectStatus ?? undefined}
                                    onChange={changeStatusHanlder}
                                    options={STATUS_OPTIONS}
                                    placeholder="Lựa chọn"
                                    className="w-full"
                                />
                            </FilterPopover>
                            <div className="add-btn">
                                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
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
                            dataSource={watchList}
                            pagination={{
                                current: offsetToPage(first, rows),
                                pageSize: rows,
                                total: recordsTotal,
                                showSizeChanger: true,
                                pageSizeOptions: [20, 30, 50, 100],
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

export default Watch;
