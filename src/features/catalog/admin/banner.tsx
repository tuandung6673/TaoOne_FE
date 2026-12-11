import { Button, Checkbox, Form, Input, Select, Table, TableColumnsType } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { ROLE } from "../../../core/routing/routes";
import { BannerDetail, DropdownInterface } from "../types";
import { catalogApi } from "../api";
import { clampText } from "../../../shared/ui/clampText";
import ImagePickerDialog from "../../../core/storage/ImagePickerDialog";
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import AdminDrawer from "../../../shared/ui/AdminDrawer";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import FilterPopover from "../../../shared/ui/FilterPopover";
import RowActionMenu from "../../../shared/ui/RowActionMenu";
import { knownValue } from "../../../shared/utils/options";
import AppForm from "../../../shared/ui/form/AppForm";
import { flagField } from "../../../shared/utils/formRules";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import "./banner.scss";
// PHÂN TRANG (đang tắt): muốn bật thì bỏ comment tất cả các đoạn có chữ "PHÂN TRANG".
// import { Pagination } from "antd";
// import { clampOffset, offsetToPage, pageToOffset } from "../../../shared/utils/pagination";

const BREADCRUMB_ITEMS = [{ label: "Banner" }];
const EMPTY_IMAGE_URL = "https://hochieuqua7.web.app/images/admin/setting/slide/empty-image.png";

function Banner() {
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [visibleRight, setVisibleRight] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [isChangeAvatar, setIsChangeAvatar] = useState<boolean>(false);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [slideParams, setSlideParams] = useState({
        screen: "",
        rules: (window.location.pathname).includes(ROLE.admin) ? 'admin' : null,
        // PHÂN TRANG
        // offSet: 0,
        // pageSize: 10,
    });
    const [slideList, setSlideList] = useState<BannerDetail[]>([]);
    // PHÂN TRANG
    // const [recordsTotal, setRecordsTotal] = useState(0);
    const [selectCtg, setSelectCtg] = useState<string | null>(null);
    const [selectedId, setSelectedId] = useState<string>();
    const [showImagePicker, setShowImagePicker] = useState<boolean>(false);
    const [listCtg, setListCtg] = useState<DropdownInterface[]>([]);
    const [bannerDetail, setBannerDetail] = useState<BannerDetail>(
        new BannerDetail()
    );
    // Đổi key để dựng lại form mỗi khi mở hoặc khi dữ liệu chi tiết tải xong (giá trị đầu của form lấy từ state).
    const [formKey, setFormKey] = useState(0);

    const fetchSlide = useCallback(async (params: typeof slideParams) => {
        try {
            const queryParams = queryString.stringify(params);
            const response = await catalogApi.getSlideList(queryParams);
            setSlideList(response.data.data);
            // PHÂN TRANG
            // setRecordsTotal(response.data.recordsTotal);
            // const offSet = clampOffset(params.offSet, params.pageSize, response.data.recordsTotal);
            // if (offSet !== params.offSet) setSlideParams((prevParams) => ({ ...prevParams, offSet }));
        } catch (err) {
            console.error(err);
        }
    }, []);

    useEffect(() => {
        const fetchCategoryDetail = async () => {
            try {
                const ctgDetailList = await catalogApi.getCategoryList(
                    queryString.stringify({
                        filter: "",
                    })
                );
                const formattedList = ctgDetailList.data.data.map((item: any) => ({
                    label: item.name,
                    value: item.code,
                }));

                setListCtg([
                    { label: "Trang chủ", value: "home" },
                    ...formattedList,
                ]);
            } catch (err) {
                console.error(err);
            }
        };

        fetchCategoryDetail();
    }, []);

    useEffect(() => {
        fetchSlide(slideParams);
    }, [slideParams, fetchSlide]);

    const imageBodyTemplate = useCallback((banner: BannerDetail) => (
        <img
            src={banner.img}
            alt={banner.img}
            style={{ objectFit: "cover" }}
            className="w-9rem h-3rem shadow-2 border-round"
        />
    ), []);

    const showHomeTemplate = useCallback((banner: BannerDetail) => (
        <Checkbox checked={String(banner.status) === "1"} />
    ), []);

    const changeCtgHanlder = useCallback((value?: string) => {
        setSelectCtg(value ?? null);
        setSlideParams((prevParams) => ({
            ...prevParams,
            screen: value ? value : "",
            // PHÂN TRANG
            // offSet: 0,
        }));
        setFilterOpen(false);
    }, []);

    // PHÂN TRANG
    // const onPageChange = useCallback((page: number, pageSize: number) => {
    //     setSlideParams((prevParams) => ({
    //         ...prevParams,
    //         offSet: pageToOffset(page, pageSize, prevParams.pageSize),
    //         pageSize,
    //     }));
    // }, []);

    const deleteSlide = useCallback(async (id?: string) => {
        try {
            const deleteResult = await catalogApi.deleteSlide(id || "");
            if (deleteResult.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thông báo",
                    detail: "Xóa bản ghi thành công !",
                    life: 2000,
                });
                fetchSlide(slideParams);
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
    }, [toast, fetchSlide, slideParams]);

    const confirmDelete = useCallback((id?: string) => {
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa bản ghi này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: () => deleteSlide(id),
        });
    }, [confirmDialog, deleteSlide]);

    const fetchDetailBanner = useCallback(async (id?: string) => {
        try {
            const detailBanner = await catalogApi.getSlideDetail(
                id || ""
            );
            setBannerDetail(detailBanner.data);
            setImageUrl(detailBanner.data.img);
            setFormKey((key) => key + 1);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const viewDetail = useCallback((id?: string) => {
        setSelectedId(id);
        setIsChangeAvatar(false);
        fetchDetailBanner(id);
        setVisibleRight(true);
    }, [fetchDetailBanner]);

    const handleSubmit = useCallback(async (values: Pick<BannerDetail, "screen" | "name" | "status">) => {
        // Gửi bản sao để không làm hỏng state (trước đây delete trực tiếp trên state nên mất id khi lưu lỗi).
        const data: any = { ...bannerDetail, ...values };
        data.img = isChangeAvatar
            ? image?.name
            : bannerDetail.img;
        if (!selectedId) {
            delete data.id;
        }
        try {
            const response = await catalogApi.postSlide(data);
            if (response.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail:
                        (!!selectedId ? "Lưu" : "Thêm mới") +
                        " thành công !",
                });
                setVisibleRight(false);
                fetchSlide(slideParams);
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
    }, [bannerDetail, isChangeAvatar, image?.name, selectedId, toast, fetchSlide, slideParams]);

    const handleCancel = useCallback(() => {
        setSelectedId(undefined);
        setVisibleRight(false);
    }, []);

    const handleAddBanner = useCallback(() => {
        setSelectedId(undefined);
        setVisibleRight(true);
        setBannerDetail(new BannerDetail());
        setImageUrl("");
        setIsChangeAvatar(false);
        setFormKey((key) => key + 1);
    }, []);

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

    const columns: TableColumnsType<BannerDetail> = [
        { title: "Hình ảnh", render: (_, row) => imageBodyTemplate(row) },
        { title: "Màn hình", dataIndex: "screen", render: clampText },
        { title: "Tên", dataIndex: "name", render: clampText },
        { title: "Hiển thị", render: (_, row) => showHomeTemplate(row) },
        {
            key: "options",
            render: (_, row) => (
                <RowActionMenu
                    actions={[
                        { key: "edit", icon: <EditOutlined />, label: "Chỉnh sửa", onClick: () => viewDetail(row.id) },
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
                                Banner
                            </div>
                        </div>
                        <div className="col-6 header-right flex align-items-center justify-content-end">
                            <FilterPopover open={filterOpen} onOpenChange={setFilterOpen}>
                                <div className="pb-1">Màn hình</div>
                                <Select
                                    value={selectCtg ?? undefined}
                                    onChange={changeCtgHanlder}
                                    options={listCtg}
                                    allowClear
                                    placeholder="Lựa chọn"
                                    className="w-full"
                                />
                            </FilterPopover>
                            <div className="add-btn">
                                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddBanner}>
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
                            dataSource={slideList}
                            pagination={false}
                        />
                    </div>
                    {/* PHÂN TRANG */}
                    {/* <Pagination
                        className="mt-3"
                        align="end"
                        current={offsetToPage(slideParams.offSet, slideParams.pageSize)}
                        pageSize={slideParams.pageSize}
                        total={recordsTotal}
                        showSizeChanger
                        pageSizeOptions={[10, 20, 30]}
                        showTotal={(total) => `Tổng số ${total} bản ghi`}
                        onChange={onPageChange}
                    /> */}
                </div>
            </div>
            <AdminDrawer open={visibleRight} onClose={() => setVisibleRight(false)}>
                <h2>Banner</h2>
                <AppForm
                    key={formKey}
                    className="form-inherit-text"
                    initialValues={{
                        screen: bannerDetail.screen,
                        name: bannerDetail.name,
                        status: bannerDetail.status,
                    }}
                    onFinish={handleSubmit}
                >
                    <div className="grid banner">
                    <div className="col-12 avatar">
                        {/* <input
                            type="file"
                            id="avatar-input"
                            accept="image/*"
                            onChange={onSelect}
                        /> */}
                        {/* <label htmlFor="avatar-input"> */}
                        <img
                            onClick={openImagePicker}
                            className="w-full"
                            src={imageUrl || EMPTY_IMAGE_URL}
                            alt={imageUrl || "error"}
                        />
                        {/* </label> */}
                    </div>
                    <div className="col-6">
                        <div>Màn hình</div>
                        <Form.Item
                            name="screen"
                            noStyle
                            getValueProps={(value) => ({ value: knownValue(listCtg, value) })}
                        >
                            <Select className="w-full" options={listCtg} />
                        </Form.Item>
                    </div>
                    <div className="col-6">
                        <div>Tên</div>
                        <Form.Item name="name" noStyle>
                            <Input className="w-full" name="name" />
                        </Form.Item>
                    </div>
                    <div className="col-6">
                        <div>Hiển thị</div>
                        <Form.Item name="status" noStyle {...flagField}>
                            <Checkbox name="status" />
                        </Form.Item>
                    </div>
                    </div>
                    <div className="flex mt-5 mr-2 justify-content-end">
                        <div className="cancel-btn mr-2">
                            <Button onClick={handleCancel}>Hủy</Button>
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
        </>
    );
}

export default Banner;
