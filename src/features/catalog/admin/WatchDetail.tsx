import { Editor } from "@tinymce/tinymce-react";
import { DeleteOutlined, PictureOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Checkbox, Input, Select, Tabs } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Editor as TinyMCEEditor } from "tinymce";
import { Category, CategoryDetail, DropdownInterface, ItemDetail } from "../types";
import { catalogApi } from "../api";
import ImagePickerDialog from "../../../core/storage/ImagePickerDialog";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import MultiSelect from "../../../shared/ui/MultiSelect";
import { intKeyFilter } from "../../../shared/utils/intKeyFilter";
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

function WatchDetail() {
    const navigate = useNavigate();
    const [image, setImage] = useState<File | null>(null);
    const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [showImagePicker, setShowImagePicker] = useState<boolean>(false);
    const [showSubImagePicker, setShowSubImagePicker] = useState<boolean>(false);
    const [selectedSubImageIndex, setSelectedSubImageIndex] = useState<number>(-1);
    const [formData, setFormData] = useState<ItemDetail>(new ItemDetail());
    const [categoryList, setCategoryList] = useState<CategoryOption[]>([]);
    const [categoryDetailList, setCategoryDetailList] = useState<
        CategoryDetail[]
    >([]);
    const [categoryDetailOptions, setCategoryDetailOptions] = useState<DropdownInterface[]>([]);
    const [sizeOptions, setSizeOptions] = useState<DropdownInterface[]>([]);
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const editorRef = useRef<TinyMCEEditor | null>(null);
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
                setFormData(productDetail.data);
                setImageUrl(productDetail.data.img);

                // Parse existing size string to array for multi-select
                if (productDetail.data.size) {
                    const sizes = productDetail.data.size.split(',').map((s: string) => s.trim()).filter((s: string) => s);
                    setSelectedSizes(sizes);
                }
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
        if (!formData.category_id) return;

        const fetchCategoryDetail = async () => {
            try {
                const queryParams = queryString.stringify({
                    category_code: formData.category_code,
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
    }, [formData.category_code]);

    useEffect(() => {
        // Load size options when category details are loaded and there's a selected category detail
        if (categoryDetailList.length > 0 && formData.category_detail_id) {
            loadSizeOptions(formData.category_detail_id, categoryDetailList);
        }
    }, [categoryDetailList, formData.category_detail_id, loadSizeOptions]);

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
        setFormData((prev) => {
            const newListImages = [...prev.listImages];
            if (selectedSubImageIndex === -1) {
                newListImages.push({ imgSource: selectedImageUrl });
            } else {
                newListImages[selectedSubImageIndex] = {
                    ...newListImages[selectedSubImageIndex],
                    imgSource: selectedImageUrl,
                };
            }
            return { ...prev, listImages: newListImages };
        });
        handleSubImagePickerHide();
    }, [selectedSubImageIndex, handleSubImagePickerHide]);

    const handleCategoryChange = useCallback((option?: CategoryOption) => {
        if (!option) return;
        setFormData((prevFormData) => ({
            ...prevFormData,
            category_code: option.code,
            category_id: option.value,
        }));
        setCategoryDetailList([]);
        setCategoryDetailOptions([]);
        setSizeOptions([]);
        setSelectedSizes([]);
    }, []);

    const handleCategoryDetailChange = useCallback((value: string) => {
        setFormData((prevFormData) => ({
            ...prevFormData,
            category_detail_id: value,
        }));

        // Load size options from selected category detail
        loadSizeOptions(value, categoryDetailList);
        setSelectedSizes([]);
    }, [loadSizeOptions, categoryDetailList]);

    const handleChange = useCallback((e: { target: { name?: string; value?: any; checked?: boolean } }) => {
        const { name, checked, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name as string]: value != null ? value : checked ? 1 : 0,
        }));
    }, []);

    const handleSizeChange = useCallback((value: string[]) => {
        setSelectedSizes(value);
        // Convert array to comma-separated string for formData
        setFormData((prev) => ({
            ...prev,
            size: value.join(',')
        }));
    }, []);

    const handleEditorChange = useCallback((content: string, key: "description" | "specs") => {
        setFormData((prev) => ({
            ...prev,
            [key]: content,
        }));
    }, []);

    const handleBack = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(async () => {
        const data: any = formData;
        data.img = isChangeAvatar
            ? image?.name
            : formData.img;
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
            }
        } catch (error) {
            toast.show({
                severity: "error",
                summary: "Thông báo",
                detail: "Không thành công !",
                life: 2000,
            });
        }
    }, [formData, isChangeAvatar, image?.name, productId, toast, navigate]);

    const handleDeleteSubImage = useCallback((index: number) => {
        setFormData((prev) => {
            const newListImages = [...prev.listImages];
            newListImages.splice(index, 1);
            return { ...prev, listImages: newListImages };
        });
    }, []);

    return (
        <>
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
                                <Button type="primary" onClick={handleSubmit}>Lưu</Button>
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
                            {formData &&
                                formData.listImages?.map((item, index) => (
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
                                            className="delete-button"
                                            onClick={() =>
                                                handleDeleteSubImage(index)
                                            }
                                        >
                                            <DeleteOutlined />
                                        </button>
                                    </div>
                                ))}
                            {formData && formData.listImages?.length < MAX_SUB_IMAGES && (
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
                                <Select
                                    className="w-full"
                                    value={knownValue(categoryList.map((item) => ({ value: item.code })), formData.category_code)}
                                    options={categoryList.map((item) => ({ label: item.label, value: item.code }))}
                                    onChange={(code) =>
                                        handleCategoryChange(
                                            categoryList.find((item) => item.code === code)
                                        )
                                    }
                                />
                            </div>
                            <div className="col-6">
                                <div className="">Loại chi tiết</div>
                                <Select
                                    className="w-full"
                                    value={knownValue(categoryDetailOptions, formData.category_detail_id)}
                                    options={categoryDetailOptions}
                                    onChange={handleCategoryDetailChange}
                                />
                            </div>
                            <div className="col-12">
                                <div className="">Tên sản phẩm</div>
                                <Input
                                    className="w-full"
                                    value={formData.name}
                                    name="name"
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-6">
                                <div className="">Giá bán</div>
                                <Input
                                    className="w-full"
                                    {...intKeyFilter}
                                    value={formData.salePrice.toLocaleString(
                                        "vi-VN"
                                    )}
                                    name="salePrice"
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-6">
                                <div className="">Giá niêm yết</div>
                                <Input
                                    className="w-full"
                                    {...intKeyFilter}
                                    value={formData.price.toLocaleString(
                                        "vi-VN"
                                    )}
                                    name="price"
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-6">
                                <div className="">Phiên bản</div>
                                <MultiSelect
                                    className="w-full"
                                    value={selectedSizes}
                                    options={sizeOptions}
                                    onChange={handleSizeChange}
                                    placeholder="Chọn phiên bản"
                                />
                            </div>
                            <div className="col-6">
                                <div className="">Hiển thị</div>
                                <Checkbox
                                    name="status"
                                    onChange={handleChange}
                                    checked={formData.status === 1 ? true : false}
                                />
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
                                        <Editor
                                            apiKey={process.env.REACT_APP_TINY_KEY}
                                            onInit={(_evt, editor) =>
                                                (editorRef.current = editor)
                                            }
                                            value={formData[key]}
                                            init={EDITOR_INIT}
                                            onEditorChange={(content) => handleEditorChange(content, key)}
                                        />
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
        </>
    );
}

export default WatchDetail;
