/* eslint-disable eqeqeq */
import { Button, Checkbox, Form, Input, Modal, Select, Table, TableColumnsType } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { CategoryDetail, DropdownInterface } from "../types";
import { Category as Ctg } from "../types";
import { useSpinner } from "../../../core/spinner/SpinnerContext";
import { uploadImage } from "../../../core/storage/uploadImage";
import { catalogApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import ImagePickerDialog from "../../../core/storage/ImagePickerDialog";
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import AdminDrawer from "../../../shared/ui/AdminDrawer";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import RowActionMenu from "../../../shared/ui/RowActionMenu";
import { knownValue } from "../../../shared/utils/options";
import AppForm from "../../../shared/ui/form/AppForm";
import { flagField } from "../../../shared/utils/formRules";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./Category.scss";

const BREADCRUMB_ITEMS = [{ label: "Phân loại" }, { label: "Loại" }];
const EMPTY_IMAGE_URL = "https://hochieuqua7.web.app/images/admin/setting/slide/empty-image.png";

interface CombinedCategory extends Ctg {
    childs: CategoryDetail[];
}

function Category() {
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [selectedId, setSelectedId] = useState<string>();
    const [selectedDetailId, setSelectedDetailId] = useState<string>();
    const [detailCtg, setDetailCtg] = useState<Ctg>(new Ctg());
    const [detailDetailCtg, setDetailDetailCtg] = useState<CategoryDetail>(
        new CategoryDetail()
    );
    const [combinedData, setCombinedData] = useState<CombinedCategory[]>([]);
    const [visibleRight, setVisibleRight] = useState(false);
    const [visibleLeft, setVisibleLeft] = useState(false);
    const [listCtg, setListCtg] = useState<DropdownInterface[]>([]);
    const [image, setImage] = useState<File | null>(null);
    const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [showImagePicker, setShowImagePicker] = useState<boolean>(false);
    const [expandedKeys, setExpandedKeys] = useState<readonly React.Key[]>([]);
    // Đổi key để dựng lại form mỗi khi mở hoặc khi dữ liệu chi tiết tải xong (giá trị đầu của form lấy từ state).
    const [ctgFormKey, setCtgFormKey] = useState(0);
    const [detailFormKey, setDetailFormKey] = useState(0);
    const { showSpinner, hideSpinner } = useSpinner();

    const fetchCategoriesAndDetails = useCallback(async () => {
        try {
            const [categoryResponse, categoryDetailResponse] =
                await Promise.all([
                    catalogApi.getCategoryList(
                        queryString.stringify({ filter: "" })
                    ), // Giả sử đây là API lấy danh sách category
                    catalogApi.getCategoryDetailList(
                        queryString.stringify({
                            category_code: "",
                            screen: "admin",
                        })
                    ), // Giả sử đây là API lấy danh sách category detail
                ]);

            const categories: Ctg[] = categoryResponse?.data?.data ?? [];
            setListCtg(categories.map((item) => ({
                label: item.name,
                value: item.id || "",
            })));
            const categoryDetails: CategoryDetail[] = categoryDetailResponse?.data?.data ?? [];

            return { categories, categoryDetails };
        } catch (err) {
            console.error(err);
            return { categories: [], categoryDetails: [] };
        }
    }, []);

    const fetchData = useCallback(async () => {
        const { categories, categoryDetails } =
            await fetchCategoriesAndDetails();
        const combined: CombinedCategory[] = categories.map((category) => ({
            ...category,
            childs: categoryDetails.filter(
                (detail) => detail.category_id === category.id
            ),
        }));
        setCombinedData(combined);
    }, [fetchCategoriesAndDetails]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const allowExpansion = useCallback((rowData: CombinedCategory) => {
        return rowData.childs?.length > 0;
    }, []);

    const imageBodyTemplate = useCallback((category: CombinedCategory) => (
        <img
            src={category.img}
            alt={category.img}
            style={{ objectFit: "contain" }}
            className="w-9rem h-3rem shadow-2 border-round"
        />
    ), []);

    const statusTemplate = useCallback((category: CombinedCategory) => (
        <Checkbox checked={String(category.status) === "1"} />
    ), []);

    const showHomeTemplate = useCallback((category: CombinedCategory) => (
        <Checkbox checked={String(category.is_show_home) === "1"} />
    ), []);

    const acceptCtg = useCallback(async (id?: string) => {
        try {
            const deleteCtg = await catalogApi.deleteCategory(id || "");
            if (deleteCtg.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 3000,
                });
                fetchData();
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: deleteCtg.message || "Không thành công !",
                    life: 3000,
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
    }, [toast, fetchData]);

    const acceptCtgDetail = useCallback(async (id?: string) => {
        try {
            const deleteCtg = await catalogApi.deleteCategoryDetail(
                id || ""
            );
            toast.show({
                severity:
                    deleteCtg.status === "success" ? "success" : "error",
                summary: "Thông báo",
                detail: deleteCtg.message,
                life: 3000,
            });
            if (deleteCtg.status === "success") {
                fetchData();
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [toast, fetchData]);

    const confirmDelete = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => acceptCtg(id),
        });
    }, [acceptCtg, confirmDialog]);

    const confirmDeleteCtgDetail = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => acceptCtgDetail(id),
        });
    }, [acceptCtgDetail, confirmDialog]);

    const uploadAvatar = useCallback(async (): Promise<void> => {
        showSpinner();
        if (image) {
            setImageUrl(await uploadImage(image));
            hideSpinner();
        }
    }, [image, showSpinner, hideSpinner]);

    const fetchCtgDetail = useCallback(async (id?: string) => {
        try {
            const detail = await catalogApi.getCategoryDetail(id || "");
            setDetailCtg(detail.data);
            setImageUrl(detail.data.img);
            setCtgFormKey((key) => key + 1);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const fetchCtgDetailDetail = useCallback(async (id?: string) => {
        try {
            const detail = await catalogApi.getCategoryDetailDetail(
                id || ""
            );
            setDetailDetailCtg(() => ({
                ...detail.data,
                size: detail.data.size ? detail.data.size.split(',') : [],
            }));
            setDetailFormKey((key) => key + 1);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const viewCtgDetail = useCallback((id?: string) => {
        setSelectedId(id);
        setIsChangeAvatar(false);
        fetchCtgDetail(id);
        setVisibleRight(true);
    }, [fetchCtgDetail]);

    const handleEditDetailDetailCtg = useCallback((id?: string) => {
        setSelectedDetailId(id);
        fetchCtgDetailDetail(id);
        setVisibleLeft(true);
    }, [fetchCtgDetailDetail]);

    const handleSaveDetailCtg = useCallback(async (values: Pick<Ctg, "code" | "name" | "order" | "status" | "is_show_home">) => {
        // Gửi bản sao để không làm hỏng state (trước đây delete trực tiếp trên state nên mất mã/id khi lưu lỗi).
        const data: Ctg = { ...detailCtg, ...values };
        data.img = isChangeAvatar
            ? image?.name
            : detailCtg.img;
        if (!selectedId) {
            delete data.id;
        }
        delete data.products;
        try {
            const response = await catalogApi.postCategory(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail:
                        (!!selectedId ? "Lưu" : "Thêm mới") +
                        " thành công !",
                });
                if (isChangeAvatar) {
                    await uploadAvatar();
                }
                setVisibleRight(false);
                fetchData();
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: response.message || "Không thành công !",
                    life: 2000,
                });
            }
        } catch (error) {
            console.log(error);
            toast.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [detailCtg, isChangeAvatar, image?.name, selectedId, toast, fetchData, uploadAvatar]);

    const submitDetailDetail = useCallback(async (values: { name: string; size: string[] }) => {
        const data: any = { ...detailDetailCtg, ...values };
        data.size = data.size ? data.size.join(',') : data.size;
        if (!selectedDetailId || selectedDetailId == "" || data.id == "" || !data.id) {
            delete data.id;
        }
        delete data.product_count;
        try {
            const response = await catalogApi.postCategoryDetail(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail:
                        (!!selectedDetailId ? "Lưu" : "Thêm mới") +
                        " thành công !",
                });
                fetchData();
                setVisibleLeft(false);
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: response.message || "Không thành công !",
                    life: 2000,
                });
            }
        } catch (error) {
            toast.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [detailDetailCtg, selectedDetailId, toast, fetchData]);

    const handleAddCtg = useCallback(() => {
        setSelectedId(undefined);
        setVisibleRight(true);
        setDetailCtg(new Ctg());
        setImageUrl("");
        setIsChangeAvatar(false);
        setCtgFormKey((key) => key + 1);
    }, []);

    const addCtgDetail = useCallback((categoryId?: string) => {
        setSelectedId(categoryId);
        setVisibleLeft(true);
        const newData: CategoryDetail = new CategoryDetail();
        newData.category_id = categoryId || "";
        setDetailDetailCtg(newData);
        setDetailFormKey((key) => key + 1);
    }, []);

    const rowExpansionTemplate = useCallback((data: CombinedCategory) => {
        return (
            <div>
                <Table
                    scroll={{ x: "max-content" }}
                    rowKey="id"
                    columns={[
                        { title: "#", render: (_, __, index) => index + 1, className: "w-4rem" },
                        { title: "Loại chi tiết", dataIndex: "name", render: clampText },
                        { title: "Số sản phẩm", dataIndex: "product_count", render: clampText },
                        { title: "Phiên bản", dataIndex: "size", render: clampText },
                        {
                            key: "options",
                            render: (_, row: CategoryDetail) => (
                                <RowActionMenu
                                    actions={[
                                        { key: "edit", icon: <EditOutlined />, label: "Chỉnh sửa", onClick: () => handleEditDetailDetailCtg(row.id) },
                                        { key: "delete", icon: <DeleteOutlined className="text-red-500" />, label: "Xóa", onClick: () => confirmDeleteCtgDetail(row.id) }
                                    ]}
                                />
                            )
                        }
                    ]}
                    dataSource={data.childs}
                    pagination={false}
                />
            </div>
        );
    }, [handleEditDetailDetailCtg, confirmDeleteCtgDetail]);

    const openImagePicker = useCallback(() => {
        setShowImagePicker(true);
    }, []);

    const handleImagePickerHide = useCallback(() => {
        setShowImagePicker(false);
    }, []);

    const handleImageSelect = useCallback((selectedImageUrl: string) => {
        setImageUrl(selectedImageUrl);
        setIsChangeAvatar(true);
        // Set a dummy file object to maintain compatibility with existing logic
        setImage(new File([], selectedImageUrl));
    }, []);

    const columns: TableColumnsType<CombinedCategory> = [
        { title: "Hình ảnh", render: (_, row) => imageBodyTemplate(row) },
        { title: "Mã", dataIndex: "code", render: clampText },
        { title: "Tên", dataIndex: "name", render: clampText },
        { title: "STT", dataIndex: "order", render: clampText },
        { title: "Trạng thái", render: (_, row) => statusTemplate(row) },
        { title: "HT Trang chủ", render: (_, row) => showHomeTemplate(row) },
        {
            key: "options",
            render: (_, row) => (
                <RowActionMenu
                    actions={[
                        { key: "add", icon: <PlusOutlined style={{ color: "#007bff" }} />, label: "Thêm", onClick: () => addCtgDetail(row.id) },
                        { key: "edit", icon: <EditOutlined />, label: "Chỉnh sửa", onClick: () => viewCtgDetail(row.id) },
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
                                Loại
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <div className="add-btn">
                                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCtg}>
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
                            dataSource={combinedData}
                            pagination={false}
                            expandable={{
                                expandedRowKeys: expandedKeys,
                                onExpandedRowsChange: setExpandedKeys,
                                expandedRowRender: rowExpansionTemplate,
                                rowExpandable: allowExpansion,
                                columnWidth: "5rem"
                            }}
                        />
                    </div>
                </div>
            </div>
            <AdminDrawer open={visibleRight} onClose={() => setVisibleRight(false)}>
                <h2>Loại</h2>
                <AppForm
                    key={ctgFormKey}
                    className="form-inherit-text"
                    initialValues={{
                        code: detailCtg.code,
                        name: detailCtg.name,
                        order: detailCtg.order,
                        status: detailCtg.status,
                        is_show_home: detailCtg.is_show_home,
                    }}
                    onFinish={handleSaveDetailCtg}
                >
                    <div className="grid catgory">
                    <div className="col-12 avatar">
                        <img
                            className="w-full"
                            onClick={openImagePicker}
                            src={imageUrl || EMPTY_IMAGE_URL}
                            alt={imageUrl || "error"}
                        />
                    </div>
                    <div className="col-6">
                        <div>Mã</div>
                        <Form.Item name="code" noStyle>
                            <Input className="w-full" name="code" disabled={!!selectedId} />
                        </Form.Item>
                    </div>
                    <div className="col-6">
                        <div>Tên</div>
                        <Form.Item name="name" noStyle>
                            <Input className="w-full" name="name" />
                        </Form.Item>
                    </div>
                    <div className="col-6">
                        <div>STT</div>
                        <Form.Item name="order" noStyle>
                            <Input className="w-full" name="order" />
                        </Form.Item>
                    </div>
                    <div className="col-3">
                        <div>Trạng thái</div>
                        <Form.Item name="status" noStyle {...flagField}>
                            <Checkbox name="status" />
                        </Form.Item>
                    </div>
                    <div className="col-3">
                        <div>Hiển thị Trang chủ</div>
                        <Form.Item name="is_show_home" noStyle {...flagField}>
                            <Checkbox name="is_show_home" />
                        </Form.Item>
                    </div>
                    </div>
                    <div className="flex mt-5 mr-2 justify-content-end">
                        <div className="cancel-btn mr-2">
                            <Button onClick={() => setVisibleRight(false)}>Hủy</Button>
                        </div>
                        <div className="save-btn">
                            <Button type="primary" htmlType="submit">Lưu</Button>
                        </div>
                    </div>
                </AppForm>
                <ImagePickerDialog
                    visible={showImagePicker}
                    onHide={handleImagePickerHide}
                    onImageSelect={handleImageSelect}
                    title="Chọn ảnh từ thư viện"
                />
            </AdminDrawer>

            <Modal
                title="Loại chi tiết"
                open={visibleLeft}
                width={600}
                centered
                maskClosable={false}
                destroyOnHidden
                footer={null}
                onCancel={() => setVisibleLeft(false)}
            >
                <AppForm
                    key={detailFormKey}
                    className="form-inherit-text"
                    initialValues={{
                        name: detailDetailCtg.name,
                        size: Array.isArray(detailDetailCtg.size) ? detailDetailCtg.size : [],
                    }}
                    onFinish={submitDetailDetail}
                >
                    <div className="grid">
                    <div className="col-12">
                        <div>Loại</div>
                        <Select
                            className="w-full"
                            options={listCtg}
                            value={knownValue(listCtg, detailDetailCtg.category_id)}
                            disabled={true}
                        />
                    </div>
                    <div className="col-12">
                        <div>Tên</div>
                        <Form.Item name="name" noStyle>
                            <Input className="w-full" name="name" />
                        </Form.Item>
                    </div>
                    <div className="col-12">
                        <div>Phân loại</div>
                        {/* Gõ rồi Enter để thêm một phiên bản. */}
                        <Form.Item name="size" noStyle>
                            <Select
                                mode="tags"
                                className="chips-input w-full"
                                open={false}
                                suffixIcon={null}
                            />
                        </Form.Item>
                    </div>
                    </div>
                    <div className="flex mt-5 mr-2 justify-content-end">
                        <div className="cancel-btn mr-2">
                            <Button onClick={() => setVisibleLeft(false)}>Hủy</Button>
                        </div>
                        <div className="save-btn">
                            <Button type="primary" htmlType="submit">Lưu</Button>
                        </div>
                    </div>
                </AppForm>
            </Modal>
        </>
    );
}

export default Category;
