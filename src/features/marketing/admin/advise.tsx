import { Table, TableColumnsType } from "antd";
import { BreadCrumb } from "primereact/breadcrumb";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import { OverlayPanel } from "primereact/overlaypanel";
import { Toast } from "primereact/toast";
import queryString from "query-string";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdviseForm } from "../types";
import { marketingApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import "./advise.scss";

const HOME_BREADCRUMB = { icon: "pi pi-home", url: "" };
const BREADCRUMB_ITEMS = [{ label: "Tư vấn" }];

const STATUS_OPTIONS = [
    { label: "Tất cả", value: null },
    { label: "Chưa tư vấn", value: 0 },
    { label: "Đã tư vấn", value: 1 }
];

const submitDateTemplate = (rowData: AdviseForm) => {
    if (!rowData.submitDate) return "";
    const d = new Date(rowData.submitDate);
    return isNaN(d.getTime())
        ? rowData.submitDate
        : d.toLocaleString("vi-VN");
};

function Advise() {
    const [selectStatus, setSelectStatus] = useState<number | null>(null);
    const toast = useRef<Toast>(null);
    const op2 = useRef<OverlayPanel>(null);
    const [adviseParams, setAdviseParams] = useState({
        status: null,
        offSet: 0,
        pageSize: 10
    });
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(10);

    const [adviseList, setAdviseList] = useState<AdviseForm[]>([]);
    const [searchValue] = useState("");

    const filteredList = useMemo(() => {
        const q = searchValue.trim().toLowerCase();
        if (!q) return adviseList;

        return adviseList.filter((row: AdviseForm) => {
            const name = row.name?.toString().toLowerCase() ?? "";
            const phone = row.phone?.toString().toLowerCase() ?? "";
            return name.includes(q) || phone.includes(q);
        });
    }, [adviseList, searchValue]);

    const goToOffset = useCallback((offset: number, pageSize: number) => {
        setRows(pageSize);
        setFirst(offset);
        setAdviseParams((prevParams) => ({
            ...prevParams,
            offSet: offset,
            pageSize,
        }));
    }, []);

    const fetchAdviseList = useCallback(async () => {
        try {
            const queryParams = queryString.stringify(adviseParams);
            const res = await marketingApi.getAdviseList(queryParams);
            // Backend response shape isn't guaranteed; handle the common patterns safely.
            const list =
                res?.data?.data ?? res?.data ?? res ?? [];
            setRecordsTotal(res.data.recordsTotal);
            // Xoá hết dòng của trang cuối thì lùi về trang còn dữ liệu.
            const offset = clampOffset(adviseParams.offSet, adviseParams.pageSize, res.data.recordsTotal);
            if (offset !== adviseParams.offSet) goToOffset(offset, adviseParams.pageSize);
            setAdviseList(Array.isArray(list) ? (list as AdviseForm[]) : []);
        } catch (err) {
            console.error(err);
            setAdviseList([]);
        }
    }, [adviseParams, goToOffset]);

    const changeCtgHanlder = useCallback((e: DropdownChangeEvent) => {
        setSelectStatus(e.value);
        // Điều kiện lọc đổi thì xem lại từ trang đầu.
        setFirst(0);
        setAdviseParams((prevParams) => ({
            ...prevParams,
            offSet: 0,
            status: e.value,
        }));
        op2.current?.toggle(e.originalEvent);
    }, []);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        goToOffset(pageToOffset(page, pageSize, rows), pageSize);
    }, [rows, goToOffset]);

    useEffect(() => {
        fetchAdviseList();
    }, [fetchAdviseList]);

    const toggleAdviseStatus = useCallback(async (rowData: AdviseForm) => {
        try {
            const currentStatus = Number(rowData.status ?? 0);
            const nextStatus = currentStatus === 1 ? 0 : 1;

            const payload: AdviseForm = {
                ...rowData,
                status: nextStatus,
                submitDate: rowData.submitDate || new Date().toISOString(),
            };

            await marketingApi.postAdvise(payload);

            toast.current?.show({
                severity: "success",
                summary: "Đã cập nhật",
                detail: `Trạng thái: ${nextStatus}`,
                life: 2000,
            });

            await fetchAdviseList();
        } catch (err) {
            console.error(err);
            toast.current?.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể cập nhật trạng thái. Vui lòng thử lại.",
                life: 2000,
            });
        }
    }, [fetchAdviseList]);

    const showStatusTemplate = useCallback((rowData: AdviseForm) => {
        const checked = Number(rowData.status ?? 0) === 1;

        return (
            <div
                onDoubleClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    toggleAdviseStatus(rowData);
                }}
            >
                <Checkbox
                    checked={checked}
                    // Disable single-click behavior; only double-click should trigger API call.
                    onChange={() => { }}
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                    }}
                />
            </div>
        );
    }, [toggleAdviseStatus]);

    const columns: TableColumnsType<AdviseForm> = [
        { title: "Họ và tên", dataIndex: "name", render: clampText },
        { title: "Số điện thoại", dataIndex: "phone", render: clampText },
        { title: "Nguồn", dataIndex: "source", render: clampText },
        { title: "Ghi chú", dataIndex: "note", render: clampText },
        { title: "Thời gian", render: (_, row) => submitDateTemplate(row) },
        { title: "Đã tư vấn", render: (_, row) => showStatusTemplate(row) }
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
                            <div className="main-title flex align-items-center ml-2">Tư vấn</div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            {/* <div className="search-btn flex">
                                <InputText
                                    placeholder="Nhập tên hoặc SĐT"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                />
                                <Button icon="pi pi-search" onClick={fetchAdviseList} />
                            </div> */}
                            <div
                                className="filter-btn"
                                onClick={(e) => op2.current?.toggle(e)}
                            >
                                <Button label="Bộ lọc" icon="pi pi-sliders-h" />
                                <OverlayPanel ref={op2}>
                                    <div
                                        className="search_advance"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div className="pb-1">Trạng thái</div>
                                        <Dropdown
                                            value={selectStatus}
                                            onChange={changeCtgHanlder}
                                            options={STATUS_OPTIONS}
                                            placeholder="Lựa chọn"
                                            className="w-full"
                                        />
                                    </div>
                                </OverlayPanel>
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
                            dataSource={filteredList}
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

export default Advise;
