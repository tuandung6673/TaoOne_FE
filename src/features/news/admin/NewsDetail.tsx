import { Button, Checkbox, Form, Input } from "antd";
import queryString from 'query-string';
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { NewsDetail } from "../types";
import { useSpinner } from "../../../core/spinner/SpinnerContext";
import { uploadImage } from "../../../core/storage/uploadImage";
import { newsApi } from "../api";
import ImagePickerDialog from "../../../core/storage/ImagePickerDialog";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import AppForm from "../../../shared/ui/form/AppForm";
import RichTextField from "../../../shared/ui/form/RichTextField";
import { flagField } from "../../../shared/utils/formRules";

const EMPTY_IMAGE_URL = "https://hochieuqua7.web.app/images/admin/setting/slide/empty-image.png";

const EDITOR_BASE_INIT = {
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

const EXCERPT_EDITOR_INIT = { ...EDITOR_BASE_INIT, height: 300, menubar: false };
const CONTENT_EDITOR_INIT = { ...EDITOR_BASE_INIT, height: 800, menubar: true };

const NewsAdminDetail = () => {
    const navigate = useNavigate();
    const { showSpinner, hideSpinner } = useSpinner();
    const { newsId } = useParams<{ newsId?: string }>();
    const toast = useToast();
    const [image, setImage] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [showImagePicker, setShowImagePicker] = useState<boolean>(false);
    const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false);
    const [newsDetail, setNewsDetail] = useState<NewsDetail>(
        new NewsDetail()
    );
    // Đổi key để dựng lại form khi dữ liệu bài viết tải xong (giá trị đầu của form lấy từ state).
    const [formKey, setFormKey] = useState(0);
    const breadcrumbItems = [
        { label: "Sản phẩm" },
        { label: !!newsId ? "Chi tiết" : "Thêm mới" },
    ];

    useEffect(() => {
        if (!newsId) return;

        const fetchDetailNews = async () => {
            try {
                const queryParam = queryString.stringify({ id: newsId, slug: "" });
                const detailBanner = await newsApi.getNewsDetail(queryParam);
                setNewsDetail(detailBanner.data);
                setImageUrl(detailBanner.data.thumbnailUrl);
                setFormKey((key) => key + 1);
            } catch (error) {
                console.log(error);
            }
        };

        fetchDetailNews();
    }, [newsId]);

    const uploadAvatar = useCallback(async (): Promise<void> => {
        showSpinner();
        if (image) {
            setImageUrl(await uploadImage(image));
            hideSpinner();
        }
    }, [image, showSpinner, hideSpinner]);

    const handleSubmit = useCallback(async (values: Pick<NewsDetail, "title" | "slug" | "status" | "excerpt" | "contentHtml">) => {
        // Gửi bản sao để không làm hỏng state (trước đây delete trực tiếp trên state nên mất id khi lưu lỗi).
        const data: any = { ...newsDetail, ...values };
        data.thumbnailUrl = isChangeAvatar
            ? image?.name
            : newsDetail.thumbnailUrl;
        if (!newsId) {
            delete data.id;
        }
        try {
            const response = await newsApi.postNews(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: response.message
                });
                if (isChangeAvatar) {
                    await uploadAvatar();
                }
                // Add delay to show toast before navigation
                setTimeout(() => {
                    navigate(-1);
                }, 500);
            } else {
                toast.show({
                    severity: "error",
                    summary: "Thông báo",
                    detail: response.message,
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
    }, [newsDetail, isChangeAvatar, image?.name, newsId, toast, uploadAvatar, navigate]);

    const handleImagePickerHide = useCallback(() => {
        setShowImagePicker(false);
    }, []);

    const handleImageSelect = useCallback((selectedImageUrl: string) => {
        setImageUrl(selectedImageUrl);
        setIsChangeAvatar(true);
        // Set a dummy file object to maintain compatibility with existing logic
        setImage(new File([], selectedImageUrl));
    }, []);

    const openImagePicker = useCallback(() => {
        setShowImagePicker(true);
    }, []);

    const handleBack = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    return (
        <AppForm
            key={formKey}
            className="form-inherit-text"
            initialValues={{
                title: newsDetail.title,
                slug: newsDetail.slug,
                status: newsDetail.status,
                excerpt: newsDetail.excerpt,
                contentHtml: newsDetail.contentHtml,
            }}
            onFinish={handleSubmit}
        >
            <div className="grid banner detail-wrapper">
                <div className="header mb-3 w-full">
                    <AppBreadcrumb items={breadcrumbItems} />
                    <div className="header-main flex justify-content-between">
                        <div className="header-left flex">
                            <div className="empty"></div>
                            <div className="main-title flex align-items-center ml-2">
                                {!!newsId ? "Chi tiết" : "Thêm mới"}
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
                <div className="col-12 avatar">
                    <img
                        className="w-full"
                        onClick={openImagePicker}
                        src={imageUrl || EMPTY_IMAGE_URL}
                        alt={imageUrl || "error"}
                    />
                </div>
                <div className="col-12">
                    <div>Tiêu đề</div>
                    <Form.Item name="title" noStyle>
                        <Input className="w-full" name="title" />
                    </Form.Item>
                </div>
                <div className="col-12">
                    <div>Slug</div>
                    <Form.Item name="slug" noStyle>
                        <Input className="w-full" name="slug" disabled={!!newsId} />
                    </Form.Item>
                </div>
                <div className="col-12">
                    <div>Hiển thị</div>
                    <Form.Item name="status" noStyle {...flagField}>
                        <Checkbox name="status" />
                    </Form.Item>
                </div>
                <div className="col-12">
                    <div>Mô tả ngắn</div>
                    <Form.Item name="excerpt" noStyle>
                        <RichTextField init={EXCERPT_EDITOR_INIT} />
                    </Form.Item>
                </div>
                <div className="col-12">
                    <div>Nội dung Bài viết</div>
                    <Form.Item name="contentHtml" noStyle>
                        <RichTextField init={CONTENT_EDITOR_INIT} />
                    </Form.Item>
                </div>
            </div>
            <ImagePickerDialog
                visible={showImagePicker}
                onHide={handleImagePickerHide}
                onImageSelect={handleImageSelect}
                title="Chọn ảnh từ thư viện"
            />
        </AppForm>
    )
}

export default NewsAdminDetail;
