import { CloseOutlined, CloudUploadOutlined, DownloadOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Form, Select, Tag, Upload } from "antd";
import { useCallback, useState } from "react";
import { reportingApi } from "../api";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import AppForm from "../../../shared/ui/form/AppForm";
import { useToastOnFailed } from "../../../shared/ui/form/useToastOnFailed";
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

interface ImportFormValues {
    month: number;
    year: number;
    file?: File;
}

interface FilePickerProps {
    value?: File;
    onChange?: (file?: File) => void;
    disabled?: boolean;
}

// Ô chọn file của form: chưa chọn thì hiện vùng kéo thả, chọn rồi thì hiện tên file kèm nút bỏ.
// Chỉ giữ file lại, bấm "Import" mới gửi lên.
function FilePicker({ value, onChange, disabled }: FilePickerProps) {
    const toast = useToast();

    const handleSelectFile = useCallback((file: File) => {
        if (file.size > MAX_FILE_SIZE) {
            toast.show({
                severity: "error",
                summary: "File quá lớn",
                detail: `${file.name}: dung lượng tối đa là 10 MB`,
                life: 3000
            });
        } else {
            onChange?.(file);
        }
        return Upload.LIST_IGNORE;
    }, [toast, onChange]);

    return value ? (
        <div className="import-file flex align-items-center justify-content-between">
            <div>
                <div>{value.name}</div>
                <div className="mt-2">
                    <span className="mr-2">{formatFileSize(value.size)}</span>
                    <Tag className="app-tag" color="#f97316">Chờ import</Tag>
                </div>
            </div>
            <Button
                type="text"
                danger
                shape="circle"
                icon={<CloseOutlined />}
                aria-label="Bỏ file"
                onClick={() => onChange?.(undefined)}
                disabled={disabled}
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
    );
}

function Import() {
    const toast = useToast();
    const [form] = Form.useForm<ImportFormValues>();
    const [uploading, setUploading] = useState(false);
    const selectedFile = Form.useWatch("file", form);
    const onFinishFailed = useToastOnFailed({
        severity: "warn",
        summary: "Chưa chọn file",
        life: 2000,
        detail: () => "Vui lòng chọn file để import",
    });

    const handleClearFile = useCallback(() => {
        form.setFieldValue("file", undefined);
    }, [form]);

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

    const handleImport = useCallback(async ({ file, month, year }: ImportFormValues) => {
        if (!file) return;

        setUploading(true);
        try {
            await reportingApi.uploadSaleRecordFile(file, month, year);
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
    }, [toast, handleClearFile]);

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

            <AppForm<ImportFormValues>
                form={form}
                className="card import-card form-inherit-text"
                initialValues={{ month: new Date().getMonth() + 1, year: CURRENT_YEAR }}
                onFinish={handleImport}
                onFinishFailed={onFinishFailed}
            >
                <div className="import-section">
                    <div className="import-section-title">1. Chọn thời gian import</div>
                    <div className="grid">
                        <div className="col-12 md:col-3">
                            <label className="import-label">Tháng</label>
                            <Form.Item name="month" noStyle>
                                <Select options={MONTH_OPTIONS} className="w-full" placeholder="Chọn tháng" />
                            </Form.Item>
                        </div>
                        <div className="col-12 md:col-3">
                            <label className="import-label">Năm</label>
                            <Form.Item name="year" noStyle>
                                <Select options={YEAR_OPTIONS} className="w-full" placeholder="Chọn năm" />
                            </Form.Item>
                        </div>
                    </div>
                </div>

                <div className="import-section">
                    <div className="import-section-title">2. Chọn file dữ liệu</div>
                    <Form.Item name="file" noStyle rules={[{ required: true }]}>
                        <FilePicker disabled={uploading} />
                    </Form.Item>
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
                        htmlType="submit"
                        disabled={!selectedFile}
                        loading={uploading}
                    >
                        Import
                    </Button>
                </div>
            </AppForm>
        </div>
    );
}

export default Import;
