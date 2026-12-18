import { Button, Table, TableColumnsType } from "antd";
import { useCallback, useEffect, useState } from "react";
import { reportingApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import { DeleteOutlined, WarningOutlined } from "@ant-design/icons";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./Import.scss";

const BREADCRUMB_ITEMS = [{ label: "Import" }, { label: "Lịch sử" }];

interface ImportHistoryItem {
    importBatchId: string;
    fileName: string;
    recordCount: number;
    month: number;
    year: number;
    importedAt: string;
}

const monthYearTemplate = (rowData: ImportHistoryItem) => `Tháng ${rowData.month}/${rowData.year}`;

const importedAtTemplate = (rowData: ImportHistoryItem) =>
    new Date(rowData.importedAt).toLocaleString("vi-VN");

function ImportHistory() {
    const toast = useToast();
    const confirmDialog = useConfirm();

    const [history, setHistory] = useState<ImportHistoryItem[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchHistory = useCallback(async () => {
        setLoading(true);
        try {
            const res = await reportingApi.getImportHistory();
            setHistory(Array.isArray(res?.data) ? res.data : []);
        } catch (err) {
            setHistory([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleDelete = useCallback(async (rowData: ImportHistoryItem) => {
        try {
            await reportingApi.deleteImportHistory(rowData.importBatchId);
            toast.show({
                severity: "success",
                summary: "Đã xóa",
                detail: `Xóa lịch sử import "${rowData.fileName}" thành công`,
                life: 2000
            });
            await fetchHistory();
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể xóa bản ghi. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [fetchHistory, toast]);

    const confirmDelete = useCallback((rowData: ImportHistoryItem) => {
        confirmDialog({
            message: `Bạn có chắc muốn xóa lịch sử import file "${rowData.fileName}"?`,
            header: "Xác nhận xóa",
            icon: <WarningOutlined />,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            danger: true,
            accept: () => handleDelete(rowData)
        });
    }, [confirmDialog, handleDelete]);

    const actionTemplate = useCallback((rowData: ImportHistoryItem) => (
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

    const columns: TableColumnsType<ImportHistoryItem> = [
        { title: "STT", render: (_, __, index) => index + 1, width: "5rem" },
        { title: "Tên file import", dataIndex: "fileName", render: clampText },
        { title: "Số dòng import", dataIndex: "recordCount", render: clampText, width: "12rem" },
        { title: "Thời gian import cho", render: (_, row) => monthYearTemplate(row), width: "12rem" },
        { title: "Ngày thực tế import", render: (_, row) => importedAtTemplate(row), width: "14rem" },
        { title: "Chức năng", render: (_, row) => actionTemplate(row), width: "8rem" }
    ];

    return (
        <div className="wrapper import-admin">
            <div className="header">
                <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Lịch sử import</div>
                    </div>
                </div>
            </div>

            <div className="card">
                <Table
                    scroll={{ x: "max-content" }}
                    rowKey="importBatchId"
                    columns={columns}
                    dataSource={history}
                    loading={loading}
                    pagination={false}
                />
            </div>
        </div>
    );
}

export default ImportHistory;
