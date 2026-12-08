import { Table, TableColumnsType } from "antd";
import { BreadCrumb } from "primereact/breadcrumb";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { SaleRecord } from "../types";
import { reportingApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import { formatCurrency, formatDate } from "../../../shared/utils/format";
import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";
import "./SaleRecordList.scss";

const HOME_BREADCRUMB = { icon: "pi pi-home", url: "" };
const BREADCRUMB_ITEMS = [{ label: "Đơn hàng Online" }];

const formatAmount = (value: number | null) => (value == null ? "" : formatCurrency(value));

function SaleRecordList() {
    const [list, setList] = useState<SaleRecord[]>([]);
    const [recordsTotal, setRecordsTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(50);
    const [phoneInput, setPhoneInput] = useState("");
    const [phone, setPhone] = useState("");

    useEffect(() => {
        const fetchList = async () => {
            setLoading(true);
            try {
                const queryParams = queryString.stringify({
                    phone,
                    offSet: first,
                    pageSize: rows
                });
                const res = await reportingApi.getSaleRecordList(queryParams);
                const data = res?.data?.data ?? res?.data ?? res ?? [];
                const total = res?.data?.recordsTotal ?? 0;
                setRecordsTotal(total);
                // Tổng số giảm làm trang hiện tại hết dữ liệu thì lùi về trang cuối.
                setFirst(clampOffset(first, rows, total));
                setList(Array.isArray(data) ? data : []);
            } catch (err) {
                setList([]);
            } finally {
                setLoading(false);
            }
        };

        fetchList();
    }, [first, rows, phone]);

    const searchHandler = useCallback(() => {
        setFirst(0);
        setPhone(phoneInput.trim());
    }, [phoneInput]);

    const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            searchHandler();
        }
    }, [searchHandler]);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        setFirst(pageToOffset(page, pageSize, rows));
        setRows(pageSize);
    }, [rows]);

    const sellPriceTemplate = useCallback((rowData: SaleRecord) => formatAmount(rowData.sellPrice), []);
    const importPriceTemplate = useCallback((rowData: SaleRecord) => formatAmount(rowData.importPrice), []);
    const costTemplate = useCallback((rowData: SaleRecord) => formatAmount(rowData.cost), []);
    const profitTemplate = useCallback((rowData: SaleRecord) => formatAmount(rowData.profit), []);
    const soldDateTemplate = useCallback((rowData: SaleRecord) => formatDate(rowData.soldDate), []);
    const deliveryDateTemplate = useCallback((rowData: SaleRecord) => formatDate(rowData.deliveryDate), []);
    const phoneTemplate = useCallback((rowData: SaleRecord) => (
        <span className={rowData.profit < 0 ? "sale-record-negative-profit" : ""}>{'0' + rowData.phone}</span>
    ), []);

    const columns: TableColumnsType<SaleRecord> = [
        { title: "STT", dataIndex: "stt", render: clampText, width: "5rem", fixed: "left" },
        { title: "Số điện thoại", render: (_, row) => phoneTemplate(row), width: "10rem" },
        { title: "Địa chỉ", dataIndex: "address", render: clampText, width: "10rem" },
        { title: "Facebook", dataIndex: "facebook", render: clampText, width: "9rem" },
        { title: "Giới tính", dataIndex: "gender", render: clampText, width: "7rem" },
        { title: "Dòng sản phẩm", dataIndex: "productLine", render: clampText, width: "8rem" },
        { title: "Size", dataIndex: "size", render: clampText, width: "6rem" },
        { title: "Màu", dataIndex: "color", render: clampText, width: "7rem" },
        { title: "Chất liệu", dataIndex: "material", render: clampText, width: "7rem" },
        { title: "IMEI", dataIndex: "imei", render: clampText, width: "10rem" },
        { title: "Loại", dataIndex: "version", render: clampText, width: "7rem" },
        { title: "Tình trạng", dataIndex: "paymentMethod", render: clampText, width: "8rem" },
        { title: "Pin (%)", dataIndex: "battery", render: clampText, width: "6rem" },
        { title: "Ngày bán", render: (_, row) => soldDateTemplate(row), width: "9rem" },
        { title: "Ngày giao", render: (_, row) => deliveryDateTemplate(row), width: "9rem" },
        { title: "Bảo hành", dataIndex: "warranty", render: clampText, width: "7rem" },
        { title: "Giá nhập", render: (_, row) => importPriceTemplate(row), width: "9rem" },
        { title: "Giá bán", render: (_, row) => sellPriceTemplate(row), width: "9rem" },
        { title: "Chi phí", render: (_, row) => costTemplate(row), width: "9rem" },
        { title: "Lợi nhuận", render: (_, row) => profitTemplate(row), width: "9rem" },
        { title: "Ghi chú", dataIndex: "note", render: clampText, width: "10rem" }
    ];

    return (
        <div className="wrapper sale-record-admin">
            <div className="header">
                <BreadCrumb model={BREADCRUMB_ITEMS} home={HOME_BREADCRUMB} />
                <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Đơn hàng Online</div>
                    </div>
                    <div className="col-6 header-right flex align-items-center justify-content-end">
                        <div className="search-btn flex">
                            <InputText
                                placeholder="Nhập số điện thoại tìm kiếm"
                                value={phoneInput}
                                onKeyDown={handleKeyDown}
                                onChange={(e) => setPhoneInput(e.target.value)}
                            />
                            <Button
                                onClick={searchHandler}
                                icon="pi pi-search"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                {/* max-content để cột giãn theo nội dung; y cộng dòng tiêu đề bằng khoảng 600px */}
                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={list}
                    loading={loading}
                    scroll={{ x: "max-content", y: 545 }}
                    pagination={{
                        current: offsetToPage(first, rows),
                        pageSize: rows,
                        total: recordsTotal,
                        showSizeChanger: true,
                        pageSizeOptions: [20, 50, 100],
                        showTotal: (total) => `Tổng số ${total} bản ghi`,
                        onChange: onPageChange
                    }}
                />
            </div>
        </div>
    );
}

export default SaleRecordList;
