import { DeleteOutlined, EnvironmentOutlined, InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Checkbox, Form, Input, Modal, Select } from "antd";
import { useCallback, useEffect, useState } from "react";
import { Address } from "../types";
import { accountApi } from "../api";
import VietnamUnitService from "../../../core/location/vietnam_unit.service";
import { useToast } from "../../../shared/ui/useToast";
import { useConfirm } from "../../../shared/ui/useConfirm";
import AppForm from "../../../shared/ui/form/AppForm";
import { useToastOnFailed } from "../../../shared/ui/form/useToastOnFailed";
import CyanTheme from "../../../core/theme/CyanTheme";
import "./AddressBook.scss";

interface LocationOption {
    label: string;
    value: number;
}

interface AddressFormValues {
    receiver_name: string;
    phone: string;
    city?: number;
    district?: number;
    ward?: number;
    address: string;
    is_default: boolean;
}

interface AddressFormProps {
    cityList: LocationOption[];
    saving: boolean;
    onSubmit: (address: Address) => void;
    onCancel: () => void;
}

const REQUIRED_MESSAGE = "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ";

// Form thêm địa chỉ. Nằm trong Modal (destroyOnHidden) nên mỗi lần mở là một form mới, giá trị luôn về rỗng.
// Tỉnh/huyện/xã giữ mã trong form, còn payload gửi đi vẫn là tên (nhãn) như trước.
function AddressForm({ cityList, saving, onSubmit, onCancel }: AddressFormProps) {
    const [form] = Form.useForm<AddressFormValues>();
    const onFinishFailed = useToastOnFailed({ detail: () => REQUIRED_MESSAGE });
    const [districtList, setDistrictList] = useState<LocationOption[]>([]);
    const [wardList, setWardList] = useState<LocationOption[]>([]);
    const city = Form.useWatch("city", form);
    const district = Form.useWatch("district", form);

    const fetchDistrict = async (cityCode: number) => {
        try {
            const listDistrict = await VietnamUnitService.getProvice(cityCode);
            const data: LocationOption[] = listDistrict?.data?.districts?.map((item: any) => ({
                label: item.name,
                value: item.code,
            })) || [];
            setDistrictList(data);
        } catch (error) {
            console.log(error);
        }
    };

    const fetchWard = async (districtCode: number) => {
        try {
            const listWard = await VietnamUnitService.getDistrict(districtCode);
            const data: LocationOption[] = listWard?.data?.wards?.map((item: any) => ({
                label: item.name,
                value: item.code,
            })) || [];
            setWardList(data);
        } catch (error) {
            console.log(error);
        }
    };

    const handleCityChange = (value?: number) => {
        form.setFieldsValue({ district: undefined, ward: undefined });
        setDistrictList([]);
        setWardList([]);
        if (value !== undefined) {
            fetchDistrict(value);
        }
    };

    const handleDistrictChange = (value?: number) => {
        form.setFieldsValue({ ward: undefined });
        setWardList([]);
        if (value !== undefined) {
            fetchWard(value);
        }
    };

    const handleFinish = (values: AddressFormValues) => {
        const labelOf = (list: LocationOption[], code?: number) =>
            list.find((item) => item.value === code)?.label || "";
        onSubmit({
            ...new Address(),
            receiver_name: values.receiver_name,
            phone: values.phone,
            tp: labelOf(cityList, values.city),
            qh: labelOf(districtList, values.district),
            px: labelOf(wardList, values.ward),
            address: values.address,
            is_default: !!values.is_default,
        });
    };

    return (
        <AppForm<AddressFormValues>
            form={form}
            className="address-form"
            toastErrors
            validateOnSubmit
            initialValues={{ receiver_name: "", phone: "", address: "", is_default: false }}
            onFinish={handleFinish}
            onFinishFailed={onFinishFailed}
        >
            <Form.Item label="Họ tên" name="receiver_name" className="form-group" rules={[{ required: true }]}>
                <Input id="receiver_name" name="receiver_name" />
            </Form.Item>
            <Form.Item label="Số điện thoại" name="phone" className="form-group" rules={[{ required: true }]}>
                <Input id="phone" name="phone" />
            </Form.Item>
            <Form.Item label="Tỉnh/Thành phố" name="city" className="form-group">
                <Select
                    className="w-full"
                    options={cityList}
                    placeholder="Chọn tỉnh/thành phố"
                    notFoundContent="Không có dữ liệu"
                    onChange={handleCityChange}
                />
            </Form.Item>
            <Form.Item label="Quận/Huyện" name="district" className="form-group">
                <Select
                    className="w-full"
                    options={districtList}
                    placeholder="Chọn quận/huyện"
                    notFoundContent="Không có dữ liệu"
                    disabled={!city}
                    onChange={handleDistrictChange}
                />
            </Form.Item>
            <Form.Item label="Phường/Xã" name="ward" className="form-group">
                <Select
                    className="w-full"
                    options={wardList}
                    placeholder="Chọn phường/xã"
                    notFoundContent="Không có dữ liệu"
                    disabled={!district}
                />
            </Form.Item>
            <Form.Item label="Địa chỉ cụ thể" name="address" className="form-group" rules={[{ required: true }]}>
                <Input id="address" name="address" />
            </Form.Item>
            <div className="form-group form-group-checkbox">
                <Form.Item name="is_default" valuePropName="checked" noStyle>
                    <Checkbox id="is_default" />
                </Form.Item>
                <label htmlFor="is_default">Đặt làm địa chỉ mặc định</label>
            </div>
            <div className="address-form-actions">
                <Button type="primary" className="shop-btn shop-btn-outlined" onClick={onCancel}>
                    Hủy
                </Button>
                <Button type="primary" className="shop-btn" htmlType="submit" loading={saving}>
                    Lưu địa chỉ
                </Button>
            </div>
        </AppForm>
    );
}

function AddressBook() {
    const toast = useToast();
    const confirmDialog = useConfirm();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(false);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [cityList, setCityList] = useState<LocationOption[]>([]);

    const fetchAddresses = useCallback(async () => {
        setLoading(true);
        try {
            const res = await accountApi.getAddressList();
            const data = res?.data?.data ?? res?.data ?? res ?? [];
            setAddresses(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
            setAddresses([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAddresses();
    }, [fetchAddresses]);

    const fetchCity = async () => {
        try {
            const listCity = await VietnamUnitService.getCity();
            const data: LocationOption[] = (listCity?.data || [])
                .map((city: any) => ({ label: city.name, value: city.code }))
                .sort((a: LocationOption, b: LocationOption) => a.label.localeCompare(b.label));
            setCityList(data);
        } catch (error) {
            console.log(error);
        }
    };

    const openAddDialog = () => {
        if (cityList.length === 0) {
            fetchCity();
        }
        setDialogVisible(true);
    };

    const handleSave = async (address: Address) => {
        setSaving(true);
        try {
            const response = await accountApi.postAddress(address);
            if (response?.status && response.status !== "success") {
                throw new Error(response.message || "save failed");
            }
            toast.show({
                severity: "success",
                summary: "Thành công",
                detail: "Đã lưu địa chỉ",
            });
            setDialogVisible(false);
            fetchAddresses();
        } catch (error: any) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: error?.response?.data?.message || "Không thể lưu địa chỉ",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (id?: string) => {
        if (!id) return;
        confirmDialog({
            header: "Xác nhận",
            message: "Bạn muốn xóa địa chỉ này không ?",
            icon: <InfoCircleOutlined />,
            danger: true,
            acceptLabel: "Xóa",
            rejectLabel: "Hủy",
            accept: async () => {
                try {
                    await accountApi.deleteAddress(id);
                    toast.show({
                        severity: "success",
                        summary: "Thành công",
                        detail: "Đã xóa địa chỉ",
                    });
                    fetchAddresses();
                } catch (error) {
                    toast.show({
                        severity: "error",
                        summary: "Lỗi",
                        detail: "Không thể xóa địa chỉ",
                    });
                }
            },
        });
    };

    const handleSetDefault = async (id?: string) => {
        if (!id) return;
        try {
            const response = await accountApi.setDefaultAddress(id);
            if (response?.status && response.status !== "success") {
                throw new Error(response.message || "set default failed");
            }
            toast.show({
                severity: "success",
                summary: "Thành công",
                detail: "Đã đặt làm địa chỉ mặc định",
            });
            fetchAddresses();
        } catch (error) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể đặt địa chỉ mặc định",
            });
        }
    };

    return (
        <CyanTheme>
            <div className="address-book">
                <div className="address-book-header">
                    <h2>Sổ địa chỉ</h2>
                    <Button type="primary" className="shop-btn" icon={<PlusOutlined />} onClick={openAddDialog}>
                        Thêm địa chỉ
                    </Button>
                </div>

                {loading ? (
                    <p className="address-book-loading">Đang tải...</p>
                ) : addresses.length === 0 ? (
                    <div className="account-placeholder">
                        <EnvironmentOutlined />
                        <h2>Chưa có địa chỉ nào</h2>
                        <p>Thêm địa chỉ giao hàng để đặt hàng nhanh hơn ở lần sau.</p>
                    </div>
                ) : (
                    <div className="address-book-list">
                        {addresses.map((addr) => (
                            <div className="address-card" key={addr.id}>
                                <div className="address-card-main">
                                    <div className="address-card-info">
                                        <div className="address-card-name">
                                            {addr.receiver_name} · {addr.phone}
                                            {addr.is_default && (
                                                <span className="address-card-badge">Mặc định</span>
                                            )}
                                        </div>
                                        <div className="address-card-detail">
                                            {[addr.address, addr.px, addr.qh, addr.tp].filter(Boolean).join(", ")}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="address-card-delete"
                                        onClick={() => handleDelete(addr.id)}
                                        aria-label="Xóa địa chỉ"
                                    >
                                        <DeleteOutlined />
                                    </button>
                                </div>
                                <div className="address-card-footer">
                                    <Checkbox
                                        id={`default-${addr.id}`}
                                        checked={!!addr.is_default}
                                        disabled={!!addr.is_default}
                                        onChange={() => handleSetDefault(addr.id)}
                                    />
                                    <label htmlFor={`default-${addr.id}`}>Đặt làm địa chỉ mặc định</label>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <Modal
                    title="Thêm địa chỉ mới"
                    open={dialogVisible}
                    onCancel={() => setDialogVisible(false)}
                    className="address-book-dialog"
                    width="min(480px, 90vw)"
                    footer={null}
                    maskClosable={false}
                    destroyOnHidden
                    centered
                >
                    <AddressForm
                        cityList={cityList}
                        saving={saving}
                        onSubmit={handleSave}
                        onCancel={() => setDialogVisible(false)}
                    />
                </Modal>
            </div>
        </CyanTheme>
    );
}

export default AddressBook;
