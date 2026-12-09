import { CloseOutlined, CloudUploadOutlined, DownloadOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Select, Tag, Upload } from "antd";
import { useCallback, useState } from "react";
import { reportingApi } from "../api";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import "./Import.scss";

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
    label: `Tháng ${i + 1}`,
    value: i + 1
}));

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 6 }, (_, i) => {
    const year = CURRENT_YEAR - i;
    return { label: String(year), value: year };
});

const BREADCRUMB_ITEMS = [{ label: "Import" }];
const MAX_FILE_SIZE = 10000000;

const formatFileSize = (bytes: number) => {
    if (bytes < 1000) return `${bytes} B`;
    if (bytes < 1000000) return `${(bytes / 1000).toFixed(1)} KB`;
    return `${(bytes / 1000000).toFixed(1)} MB`;
};

function Import() {
    const toast = useToast();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
    const [year, setYear] = useState<number>(CURRENT_YEAR);
    const [uploading, setUploading] = useState(false);

    // Chỉ giữ file lại, bấm "Import" mới gửi lên.
    const handleSelectFile = useCallback((file: File) => {
        if (file.size > MAX_FILE_SIZE) {
            toast.show({
                severity: "error",
                summary: "File quá lớn",
                detail: `${file.name}: dung lượng tối đa là 10 MB`,
                life: 3000
            });
        } else {
            setSelectedFile(file);
        }
        return Upload.LIST_IGNORE;
    }, [toast]);

    const handleClearFile = useCallback(() => {
        setSelectedFile(null);
    }, []);

    const handleDownloadTemplate = useCallback(async () => {
        try {
            const blob = await reportingApi.downloadProductSample();
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "TaoOne_DoanhThuThang.xlsx");
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể tải file mẫu. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [toast]);

    const handleImport = useCallback(async () => {
        if (!selectedFile) {
            toast.show({
                severity: "warn",
                summary: "Chưa chọn file",
                detail: "Vui lòng chọn file để import",
                life: 2000
            });
            return;
        }

        setUploading(true);
        try {
            await reportingApi.uploadSaleRecordFile(selectedFile, month, year);
            toast.show({
                severity: "success",
                summary: "Import thành công",
                detail: "File đã được tải lên thành công",
                life: 2000
            });
            handleClearFile();
        } catch (error) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể import file. Vui lòng thử lại.",
                life: 2000
            });
        } finally {
            setUploading(false);
        }
    }, [selectedFile, toast, month, year, handleClearFile]);

    return (
        <div className="wrapper import-admin">
            <div className="header">
                <AppBreadcrumb items={BREADCRUMB_ITEMS} />
                <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Import doanh thu</div>
                    </div>
                    <div className="col-6 header-right flex align-items-center justify-content-end">
                        <Button
                            block
                            color="primary"
                            variant="outlined"
                            icon={<DownloadOutlined />}
                            onClick={handleDownloadTemplate}
                        >
                            Tải file mẫu
                        </Button>
                    </div>
                </div>
            </div>

            <div className="card import-card">
                <div className="import-section">
                    <div className="import-section-title">1. Chọn thời gian import</div>
                    <div className="grid">
                        <div className="col-12 md:col-3">
                            <label className="import-label">Tháng</label>
                            <Select
                                value={month}
                                options={MONTH_OPTIONS}
                                onChange={setMonth}
                                className="w-full"
                                placeholder="Chọn tháng"
                            />
                        </div>
                        <div className="col-12 md:col-3">
                            <label className="import-label">Năm</label>
                            <Select
                                value={year}
                                options={YEAR_OPTIONS}
                                onChange={setYear}
                                className="w-full"
                                placeholder="Chọn năm"
                            />
                        </div>
                    </div>
                </div>

                <div className="import-section">
                    <div className="import-section-title">2. Chọn file dữ liệu</div>
                    {selectedFile ? (
                        <div className="import-file flex align-items-center justify-content-between">
                            <div>
                                <div>{selectedFile.name}</div>
                                <div className="mt-2">
                                    <span className="mr-2">{formatFileSize(selectedFile.size)}</span>
                                    <Tag className="app-tag" color="#f97316">Chờ import</Tag>
                                </div>
                            </div>
                            <Button
                                type="text"
                                danger
                                shape="circle"
                                icon={<CloseOutlined />}
                                aria-label="Bỏ file"
                                onClick={handleClearFile}
                                disabled={uploading}
                            />
                        </div>
                    ) : (
                        <Upload.Dragger
                            name="importFile"
                            accept=".xlsx,.xls,.csv"
                            maxCount={1}
                            showUploadList={false}
                            beforeUpload={handleSelectFile}
                        >
                            <div className="import-dropzone">
                                <CloudUploadOutlined className="import-dropzone-icon" />
                                <p className="m-0">Kéo thả file vào đây hoặc bấm để chọn file</p>
                                <p className="m-0 import-dropzone-hint">Định dạng hỗ trợ: .xlsx, .xls, .csv</p>
                            </div>
                        </Upload.Dragger>
                    )}
                </div>

                <div className="import-actions flex justify-content-end">
                    <Button
                        block
                        color="primary"
                        variant="text"
                        icon={<CloseOutlined />}
                        className="mr-2"
                        onClick={handleClearFile}
                        disabled={!selectedFile || uploading}
                    >
                        Hủy
                    </Button>
                    <Button
                        block
                        type="primary"
                        icon={<UploadOutlined />}
                        onClick={handleImport}
                        disabled={!selectedFile}
                        loading={uploading}
                    >
                        Import
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default Import;
