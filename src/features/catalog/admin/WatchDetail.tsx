import { DeleteOutlined, PictureOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Checkbox, Form, Input, Select, Tabs } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Category, CategoryDetail, DropdownInterface, ItemDetail, SubImage } from "../types";
import { catalogApi } from "../api";
import ImagePickerDialog from "../../../core/storage/ImagePickerDialog";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import MultiSelect from "../../../shared/ui/MultiSelect";
import AppForm from "../../../shared/ui/form/AppForm";
import IntegerInput from "../../../shared/ui/form/IntegerInput";
import RichTextField from "../../../shared/ui/form/RichTextField";
import { flagField } from "../../../shared/utils/formRules";
import { knownValue } from "../../../shared/utils/options";
import "./WatchDetail.scss";

const EMPTY_IMAGE_URL = "https://hochieuqua7.web.app/images/admin/setting/slide/empty-image.png";
const EMPTY_SUB_IMAGE_URL = "https://static.vecteezy.com/system/resources/previews/004/141/669/non_2x/no-photo-or-blank-image-icon-loading-images-or-missing-image-mark-image-not-available-or-image-coming-soon-sign-simple-nature-silhouette-in-frame-isolated-illustration-vector.jpg";
const MAX_SUB_IMAGES = 6;

const EDITOR_INIT = {
    height: 500,
    menubar: true,
    plugins: [
        "advlist",
        "autolink",
        "lists",
        "link",
        "image",
        "charmap",
        "preview",
        "anchor",
        "searchreplace",
        "visualblocks",
        "code",
        "fullscreen",
        "insertdatetime",
        "media",
        "table",
        "code",
        "help",
        "wordcount",
    ],
    toolbar:
        "undo redo | blocks fontfamily fontsize | " +
        "bold italic forecolor | alignleft aligncenter " +
        "alignright alignjustify | bullist numlist outdent indent | " +
        "removeformat | help",
    content_style:
        "body { font-family:Arial,sans-serif; font-size:14px;}",
};

interface CategoryOption {
    label: string;
    value: string;
    code: string;
}

// Giá trị đầu của form (size là mảng phiên bản; lúc gửi mới nối lại thành chuỗi).
const INITIAL_VALUES = { ...new ItemDetail(), size: [] as string[] };

function WatchDetail() {
    const navigate = useNavigate();
    const [image, setImage] = useState<File | null>(null);
    const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [showImagePicker, setShowImagePicker] = useState<boolean>(false);
    const [showSubImagePicker, setShowSubImagePicker] = useState<boolean>(false);
    const [selectedSubImageIndex, setSelectedSubImageIndex] = useState<number>(-1);
    const [form] = Form.useForm();
    // Bản ghi gốc từ server; giá trị người dùng sửa nằm trong form, ảnh phụ giữ ở listImages.
    const [record, setRecord] = useState<ItemDetail>(new ItemDetail());
    const [listImages, setListImages] = useState<SubImage[]>([]);
    const categoryCode: string | undefined = Form.useWatch("category_code", form);
    const categoryId: string | undefined = Form.useWatch("category_id", form);
    const categoryDetailId: string | undefined = Form.useWatch("category_detail_id", form);
    const [categoryList, setCategoryList] = useState<CategoryOption[]>([]);
    const [categoryDetailList, setCategoryDetailList] = useState<
        CategoryDetail[]
    >([]);
    const [categoryDetailOptions, setCategoryDetailOptions] = useState<DropdownInterface[]>([]);
    const [sizeOptions, setSizeOptions] = useState<DropdownInterface[]>([]);
    const toast = useToast();
    // them moi se ko co productId nen se check (productId)
    const { productId } = useParams<{ productId?: string }>();
    const breadcrumbItems = [
        { label: "Sản phẩm" },
        { label: !!productId ? "Chi tiết" : "Thêm mới" },
    ];

    const loadSizeOptions = useCallback((categoryDetailId: string, list: CategoryDetail[]) => {
        const selectedCategoryDetail = list.find(item => item.id === categoryDetailId);
        if (selectedCategoryDetail && selectedCategoryDetail.size) {
            setSizeOptions(selectedCategoryDetail.size.split(',').map((size: string) => ({
                label: size.trim(),
                value: size.trim()
            })));
        } else {
            setSizeOptions([]);
        }
    }, []);

    useEffect(() => {
        const fetchDetailProduct = async (id: string) => {
            try {
                const productDetail = await catalogApi.getProductDetail(id);
                const data: ItemDetail = productDetail.data;
                setRecord(data);
                setListImages(data.listImages ?? []);
                setImageUrl(data.img as string);

                // Parse existing size string to array for multi-select
                const sizes = data.size
                    ? data.size.split(',').map((s: string) => s.trim()).filter((s: string) => s)
                    : [];
                form.setFieldsValue({ ...data, size: sizes });
            } catch (error) {
                console.log(error);
            }
        };

        const fetchCategory = async () => {
            try {
                const categoryList = await catalogApi.getCategoryList("");
                setCategoryList(categoryList.data.data.map((item: Category) => ({
                    label: item.name,
                    value: item.id || "",
                    code: item.code,
                })));
            } catch (err) {
                console.log(err);
            }
        };

        if (!!productId) {
            fetchDetailProduct(productId);
        }
        fetchCategory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!categoryId) return;

        const fetchCategoryDetail = async () => {
            try {
                const queryParams = queryString.stringify({
                    category_code: categoryCode,
                });
                const categoryDetailList = await catalogApi.getCategoryDetailList(
                    queryParams
                );
                setCategoryDetailList(categoryDetailList.data.data);
                setCategoryDetailOptions(categoryDetailList.data.data.map(
                    (item: CategoryDetail) => ({
                        label: item.name,
                        value: item.id,
                    })
                ));
            } catch (error) {
                console.log(error);
            }
        };

        fetchCategoryDetail();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryCode]);

    useEffect(() => {
        // Load size options when category details are loaded and there's a selected category detail
        if (categoryDetailList.length > 0 && categoryDetailId) {
            loadSizeOptions(categoryDetailId, categoryDetailList);
        }
    }, [categoryDetailList, categoryDetailId, loadSizeOptions]);

    const handleImageSelect = useCallback((selectedImageUrl: string) => {
        setImageUrl(selectedImageUrl);
        setIsChangeAvatar(true);
        // Set a dummy file object to maintain compatibility with existing logic
        setImage(new File([], selectedImageUrl));
    }, []);

    const openImagePicker = useCallback(() => {
        setShowImagePicker(true);
    }, []);

    const handleImagePickerHide = useCallback(() => {
        setShowImagePicker(false);
    }, []);

    const handleSubImagePickerHide = useCallback(() => {
        setShowSubImagePicker(false);
        setSelectedSubImageIndex(-1);
    }, []);

    const openSubImagePicker = useCallback((index: number) => {
        setSelectedSubImageIndex(index);
        setShowSubImagePicker(true);
    }, []);

    const handleSubImageSelect = useCallback((selectedImageUrl: string) => {
        setListImages((prev) => {
            const newListImages = [...prev];
            if (selectedSubImageIndex === -1) {
                newListImages.push({ imgSource: selectedImageUrl });
            } else {
                newListImages[selectedSubImageIndex] = {
                    ...newListImages[selectedSubImageIndex],
                    imgSource: selectedImageUrl,
                };
            }
            return newListImages;
        });
        handleSubImagePickerHide();
    }, [selectedSubImageIndex, handleSubImagePickerHide]);

    const handleCategoryChange = useCallback((code: string) => {
        const option = categoryList.find((item) => item.code === code);
        if (!option) return;
        // Ô Loại (category_code) do Form.Item giữ; category_id đi kèm được cập nhật ở đây.
        form.setFieldsValue({ category_id: option.value, size: [] });
        setCategoryDetailList([]);
        setCategoryDetailOptions([]);
        setSizeOptions([]);
    }, [categoryList, form]);

    const handleCategoryDetailChange = useCallback((value: string) => {
        // Load size options from selected category detail
        loadSizeOptions(value, categoryDetailList);
        form.setFieldsValue({ size: [] });
    }, [loadSizeOptions, categoryDetailList, form]);

    const handleBack = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(async () => {
        // Gộp bản ghi gốc với giá trị trong form (kể cả ô ở tab chưa mở) thành một bản sao để gửi,
        // không sửa trực tiếp state (trước đây delete trên state nên mất mã loại khi lưu lỗi).
        const values = form.getFieldsValue(true);
        const data: any = {
            ...record,
            ...values,
            size: Array.isArray(values.size) ? values.size.join(',') : values.size,
            listImages,
        };
        data.img = isChangeAvatar
            ? image?.name
            : record.img;
        delete data.category_code;
        delete data.category_detail_name;
        if (!productId) {
            delete data.id;
        }

        try {
            const response = await catalogApi.postProduct(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail:
                        (!!productId ? "Lưu" : "Thêm mới") +
                        " thành công !",
                });
                navigate(-1);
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
    }, [form, record, listImages, isChangeAvatar, image?.name, productId, toast, navigate]);

    const handleDeleteSubImage = useCallback((index: number) => {
        setListImages((prev) => {
            const newListImages = [...prev];
            newListImages.splice(index, 1);
            return newListImages;
        });
    }, []);

    return (
        <AppForm
            form={form}
            className="form-inherit-text"
            initialValues={INITIAL_VALUES}
            onFinish={handleSubmit}
        >
            <div className="detail-wrapper product-detail">
                <div className="header mb-3">
                    <AppBreadcrumb items={breadcrumbItems} />
                    <div className="header-main flex justify-content-between">
                        <div className="header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                {!!productId ? "Chi tiết" : "Thêm mới"}
                            </div>
                        </div>
                        <div className="flex mr-3">
                            <div className="cancel-btn mr-2">
                                <Button onClick={handleBack}>Hủy</Button>
                            </div>
                            <div className="save-btn">
                                <Button type="primary" htmlType="submit">Lưu</Button>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid">
                    <div className="col-12 md:col-3">
                        <div className="avatar">
                            <div className="avatar-preview">
                                <img
                                    className="w-full"
                                    src={imageUrl || EMPTY_IMAGE_URL}
                                    alt={imageUrl || "error"}
                                />
                            </div>
                            <Button
                                type="primary"
                                block
                                icon={<PictureOutlined />}
                                onClick={openImagePicker}
                                className="wrap-label mb-2"
                                loading={showImagePicker}
                                disabled={showImagePicker}
                            >
                                Chọn ảnh từ thư viện
                            </Button>
                        </div>
                        <div className="grid mt-2">
                            {listImages.map((item, index) => (
                                    <div
                                        className="col-4 sub-image"
                                        key={index}
                                    >
                                        <img
                                            onClick={() => openSubImagePicker(index)}
                                            src={item.imgSource || EMPTY_SUB_IMAGE_URL}
                                            alt=""
                                        />
                                        <button
                                            type="button"
                                            className="delete-button"
                                            onClick={() =>
                                                handleDeleteSubImage(index)
                                            }
                                        >
                                            <DeleteOutlined />
                                        </button>
                                    </div>
                                ))}
                            {listImages.length < MAX_SUB_IMAGES && (
                                <div className="col-4 sub-image add-image cursor-pointer" onClick={() => openSubImagePicker(-1)}>
                                    <div
                                        className="flex justify-content-center align-items-center h-full"
                                    >
                                        <PlusOutlined className="text-3xl" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-12 md:col-9 md:pl-5">
                        <div className="grid">
                            <div className="col-6">
                                <div className="">Loại</div>
                                <Form.Item
                                    name="category_code"
                                    noStyle
                                    getValueProps={(value) => ({ value: knownValue(categoryList.map((item) => ({ value: item.code })), value) })}
                                >
                                    <Select
                                        className="w-full"
                                        options={categoryList.map((item) => ({ label: item.label, value: item.code }))}
                                        onChange={handleCategoryChange}
                                    />
                                </Form.Item>
                                <Form.Item name="category_id" hidden>
                                    <Input />
                                </Form.Item>
                            </div>
                            <div className="col-6">
                                <div className="">Loại chi tiết</div>
                                <Form.Item
                                    name="category_detail_id"
                                    noStyle
                                    getValueProps={(value) => ({ value: knownValue(categoryDetailOptions, value) })}
                                >
                                    <Select
                                        className="w-full"
                                        options={categoryDetailOptions}
                                        onChange={handleCategoryDetailChange}
                                    />
                                </Form.Item>
                            </div>
                            <div className="col-12">
                                <div className="">Tên sản phẩm</div>
                                <Form.Item name="name" noStyle>
                                    <Input className="w-full" name="name" />
                                </Form.Item>
                            </div>
                            <div className="col-6">
                                <div className="">Giá bán</div>
                                <Form.Item name="salePrice" noStyle>
                                    <IntegerInput className="w-full" name="salePrice" thousands />
                                </Form.Item>
                            </div>
                            <div className="col-6">
                                <div className="">Giá niêm yết</div>
                                <Form.Item name="price" noStyle>
                                    <IntegerInput className="w-full" name="price" thousands />
                                </Form.Item>
                            </div>
                            <div className="col-6">
                                <div className="">Phiên bản</div>
                                <Form.Item name="size" noStyle>
                                    <MultiSelect
                                        className="w-full"
                                        options={sizeOptions}
                                        placeholder="Chọn phiên bản"
                                    />
                                </Form.Item>
                            </div>
                            <div className="col-6">
                                <div className="">Hiển thị</div>
                                <Form.Item name="status" noStyle {...flagField}>
                                    <Checkbox name="status" />
                                </Form.Item>
                            </div>
                        </div>
                        <div className="description editor p-2 mt-3">
                            <Tabs
                                items={[
                                    { key: "description" as const, label: "Mô tả" },
                                    { key: "specs" as const, label: "Thông số kĩ thuật" }
                                ].map(({ key, label }) => ({
                                    key,
                                    label,
                                    children: (
                                        <Form.Item name={key} noStyle>
                                            <RichTextField init={EDITOR_INIT} />
                                        </Form.Item>
                                    )
                                }))}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Picker Dialogs */}
            <ImagePickerDialog
                visible={showImagePicker}
                onHide={handleImagePickerHide}
                onImageSelect={handleImageSelect}
                title="Chọn ảnh từ thư viện"
            />
            <ImagePickerDialog
                visible={showSubImagePicker}
                onHide={handleSubImagePickerHide}
                onImageSelect={handleSubImageSelect}
                title="Chọn ảnh phụ từ thư viện"
            />
        </AppForm>
    );
}

export default WatchDetail;
