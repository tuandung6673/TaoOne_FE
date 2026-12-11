import { Button, Checkbox, Form, Input, Radio } from "antd";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VoucherModel } from "../types";
import { salesApi } from "../api";
import { formatDateParam } from "../../../shared/utils/format";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import MultiSelect from "../../../shared/ui/MultiSelect";
import AppForm from "../../../shared/ui/form/AppForm";
import DateRangeField from "../../../shared/ui/form/DateRangeField";
import IntegerInput from "../../../shared/ui/form/IntegerInput";
import { useToastOnFailed } from "../../../shared/ui/form/useToastOnFailed";
import { flagField } from "../../../shared/utils/formRules";
import "./VoucherDetail.scss";

// Danh mục sản phẩm thuộc catalog, được `app` truyền vào.
interface ScopeCategory {
    id?: string;
    code: string;
    name: string;
}

interface ScopeCategoryDetail {
    id: string;
    name: string;
}

interface Props {
    getCategoryList: (queryParams: string) => Promise<any>;
    getCategoryDetailList: (queryParams: string) => Promise<any>;
}

function VoucherDetail({ getCategoryList, getCategoryDetailList }: Props) {
    const navigate = useNavigate();
    const { voucherId } = useParams<{ voucherId?: string }>();
    const toast = useToast();

    const breadcrumbItems = [{ label: "Voucher" }, { label: !!voucherId ? "Chỉnh sửa" : "Thêm mới" }];

    const [form] = Form.useForm();
    // Bản ghi gốc từ server; giá trị người dùng sửa nằm trong form. Phạm vi danh mục giữ ở state riêng bên dưới.
    const [record, setRecord] = useState<VoucherModel>(new VoucherModel());
    const discountType: VoucherModel["discount_type"] = Form.useWatch("discount_type", form);
    const applyScope: VoucherModel["apply_scope"] = Form.useWatch("apply_scope", form);
    // Hai ô bắt buộc báo bằng hai toast cảnh báo riêng: lỗi đầu tiên theo thứ tự ô quyết định câu hiện ra.
    const onFinishFailed = useToastOnFailed({ severity: "warn", summary: "Thiếu thông tin", life: 2000 });

    const [categoryOptions, setCategoryOptions] = useState<ScopeCategory[]>([]);
    const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
    const [detailsByCategory, setDetailsByCategory] = useState<Record<string, ScopeCategoryDetail[]>>({});
    const [selectedDetailsMap, setSelectedDetailsMap] = useState<Record<string, string[]>>({});

    const fetchCategoryOptions = useCallback(async () => {
        try {
            const res = await getCategoryList(queryString.stringify({ filter: "" }));
            const data: ScopeCategory[] = res?.data?.data ?? [];
            setCategoryOptions(data);
            return data;
        } catch (err) {
            setCategoryOptions([]);
            return [];
        }
    }, [getCategoryList]);

    // CategoryDetail chỉ lọc được theo category_code — categoryId vẫn dùng làm key lưu trữ/submit.
    const fetchCategoryDetails = useCallback(async (categoryId: string, categoryCode: string) => {
        try {
            const res = await getCategoryDetailList(queryString.stringify({ category_code: categoryCode }));
            setDetailsByCategory((prev) => ({ ...prev, [categoryId]: res?.data?.data ?? [] }));
        } catch (err) {
            setDetailsByCategory((prev) => ({ ...prev, [categoryId]: [] }));
        }
    }, [getCategoryDetailList]);

    const fetchVoucherDetail = useCallback(async (id: string, categoryList: ScopeCategory[]) => {
        try {
            const res = await salesApi.getVoucherDetail(id);
            const detail: VoucherModel = res?.data ?? res;
            setRecord(detail);
            form.setFieldsValue({
                ...detail,
                dateRange:
                    detail.start_date && detail.end_date
                        ? [new Date(detail.start_date), new Date(detail.end_date)]
                        : undefined,
            });
            if (detail.apply_scope === "category" && Array.isArray(detail.categories)) {
                const catIds = detail.categories.map((c) => c.category_id);
                setSelectedCategoryIds(catIds);
                const detailsMap: Record<string, string[]> = {};
                detail.categories.forEach((c) => {
                    detailsMap[c.category_id] = (c.category_details ?? []).map((d) => d.category_detail_id);
                });
                setSelectedDetailsMap(detailsMap);
                catIds.forEach((catId) => {
                    const category = categoryList.find((c) => c.id === catId);
                    if (category?.code) {
                        fetchCategoryDetails(catId, category.code);
                    }
                });
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể tải thông tin voucher",
                life: 2000
            });
        }
    }, [fetchCategoryDetails, toast, form]);

    useEffect(() => {
        const init = async () => {
            const categories = await fetchCategoryOptions();
            if (voucherId) {
                await fetchVoucherDetail(voucherId, categories);
            }
        };
        init();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCategorySelectChange = useCallback((ids: string[]) => {
        setSelectedCategoryIds(ids);
        ids.forEach((catId) => {
            if (!detailsByCategory[catId]) {
                const category = categoryOptions.find((c) => c.id === catId);
                if (category?.code) {
                    fetchCategoryDetails(catId, category.code);
                }
            }
        });
        setSelectedDetailsMap((prev) => {
            const next: Record<string, string[]> = {};
            ids.forEach((catId) => {
                next[catId] = prev[catId] ?? [];
            });
            return next;
        });
    }, [detailsByCategory, categoryOptions, fetchCategoryDetails]);

    const toggleApplyAll = useCallback((categoryId: string, applyAll: boolean) => {
        setSelectedDetailsMap((prev) => ({
            ...prev,
            [categoryId]: applyAll ? [] : prev[categoryId] ?? []
        }));
    }, []);

    const toggleDetailChecked = useCallback((categoryId: string, detailId: string, checked: boolean) => {
        setSelectedDetailsMap((prev) => {
            const current = prev[categoryId] ?? [];
            const next = checked ? [...current, detailId] : current.filter((id) => id !== detailId);
            return { ...prev, [categoryId]: next };
        });
    }, []);

    const handleBack = useCallback(() => navigate(-1), [navigate]);

    const handleSubmit = useCallback(async () => {
        // Đọc cả ô đang bị ẩn (ví dụ "Giảm tối đa" khi chọn giảm theo số tiền) để giữ giá trị đã nhập.
        const { dateRange, ...values } = form.getFieldsValue(true);
        const data: any = {
            ...record,
            ...values,
            start_date: formatDateParam(dateRange[0]),
            end_date: formatDateParam(dateRange[1]),
            categories:
                values.apply_scope === "category"
                    ? selectedCategoryIds.map((catId) => ({
                          category_id: catId,
                          category_details: (selectedDetailsMap[catId] ?? []).map((detailId) => ({
                              category_detail_id: detailId
                          }))
                      }))
                    : []
        };

        if (!voucherId) {
            delete data.id;
        }

        try {
            const response = await salesApi.postVoucher(data);
            if (response?.status === "success") {
                toast.show({
                    severity: "success",
                    summary: "Thành công",
                    detail: "Lưu voucher thành công",
                    life: 2000
                });
                navigate(-1);
            } else {
                throw new Error("save failed");
            }
        } catch (err) {
            toast.show({
                severity: "error",
                summary: "Lỗi",
                detail: "Không thể lưu voucher. Vui lòng thử lại.",
                life: 2000
            });
        }
    }, [form, record, selectedCategoryIds, voucherId, toast, selectedDetailsMap, navigate]);

    return (
        <AppForm
            form={form}
            className="form-inherit-text"
            toastErrors
            validateOnSubmit
            initialValues={{ ...new VoucherModel(), dateRange: undefined }}
            onFinish={handleSubmit}
            onFinishFailed={onFinishFailed}
        >
        <div className="detail-wrapper voucher-detail-admin">
            <div className="header">
                <AppBreadcrumb items={breadcrumbItems} />
                <div className="header-main flex justify-content-between align-items-center">
                    {/* <div className="header-left main-title">{!!voucherId ? "Chỉnh sửa voucher" : "Thêm mới voucher"}</div> */}
                    <div className="flex">
                        <div className="cancel-btn mr-2">
                            <Button onClick={handleBack}>Hủy</Button>
                        </div>
                        <div className="save-btn">
                            <Button type="primary" htmlType="submit">Lưu</Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card voucher-form-card">
                <div className="voucher-section-title">A. Thông tin cơ bản</div>
                <div className="grid">
                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Code</label>
                        <Form.Item
                            name="code"
                            noStyle
                            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập Code và Tên voucher" }]}
                        >
                            <Input name="code" className="w-full" />
                        </Form.Item>
                    </div>
                    <div className="col-12 md:col-8">
                        <label className="voucher-label">Tên voucher</label>
                        <Form.Item
                            name="name"
                            noStyle
                            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập Code và Tên voucher" }]}
                        >
                            <Input name="name" className="w-full" />
                        </Form.Item>
                    </div>

                    <div className="col-12">
                        <label className="voucher-label">Loại giảm giá</label>
                        <Form.Item name="discount_type" noStyle>
                            <Radio.Group className="flex gap-4 mt-2">
                                <Radio id="discount_percent" name="discount_type" value="percent">
                                    Giảm theo %
                                </Radio>
                                <Radio id="discount_amount" name="discount_type" value="amount">
                                    Giảm theo số tiền
                                </Radio>
                            </Radio.Group>
                        </Form.Item>
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">
                            {discountType === "percent" ? "Giá trị giảm (%)" : "Giá trị giảm (VNĐ)"}
                        </label>
                        <Form.Item name="discount_value" noStyle normalize={(value) => value ?? 0}>
                            <IntegerInput name="discount_value" valueType="number" className="w-full" />
                        </Form.Item>
                    </div>

                    {discountType === "percent" && (
                        <div className="col-12 md:col-4">
                            <label className="voucher-label">Giảm tối đa (VNĐ)</label>
                            <Form.Item name="max_discount_amount" noStyle>
                                <IntegerInput valueType="number" className="w-full" placeholder="Không giới hạn" />
                            </Form.Item>
                        </div>
                    )}

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giá trị đơn tối thiểu (VNĐ)</label>
                        <Form.Item name="min_order_amount" noStyle>
                            <IntegerInput valueType="number" className="w-full" placeholder="Không yêu cầu" />
                        </Form.Item>
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Thời gian hiệu lực</label>
                        <Form.Item
                            name="dateRange"
                            noStyle
                            rules={[{ required: true, message: "Vui lòng chọn thời gian hiệu lực" }]}
                        >
                            <DateRangeField className="w-full" />
                        </Form.Item>
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giới hạn tổng lượt dùng</label>
                        <Form.Item name="usage_limit" noStyle>
                            <IntegerInput valueType="number" className="w-full" placeholder="Không giới hạn" />
                        </Form.Item>
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giới hạn lượt dùng/khách (SĐT)</label>
                        <Form.Item name="usage_limit_per_user" noStyle>
                            <IntegerInput valueType="number" className="w-full" placeholder="Không giới hạn" />
                        </Form.Item>
                    </div>

                    <div className="col-12 md:col-4 flex align-items-end">
                        <Form.Item name="status" noStyle {...flagField}>
                            <Checkbox id="status" name="status">
                                Kích hoạt voucher
                            </Checkbox>
                        </Form.Item>
                    </div>
                </div>
            </div>

            <div className="card voucher-form-card">
                <div className="voucher-section-title">B. Phạm vi áp dụng</div>
                <Form.Item name="apply_scope" noStyle>
                    <Radio.Group className="flex gap-4 mb-3">
                        <Radio id="scope_all" name="apply_scope" value="all">
                            Áp dụng toàn bộ sản phẩm
                        </Radio>
                        <Radio id="scope_category" name="apply_scope" value="category">
                            Áp dụng theo danh mục
                        </Radio>
                    </Radio.Group>
                </Form.Item>

                {applyScope === "category" && (
                    <div className="voucher-category-scope">
                        <label className="voucher-label">Danh mục áp dụng</label>
                        <MultiSelect
                            className="w-full mb-3"
                            value={selectedCategoryIds}
                            options={categoryOptions.map((category) => ({ label: category.name, value: category.id || "" }))}
                            onChange={handleCategorySelectChange}
                            placeholder="Chọn danh mục"
                        />

                        {selectedCategoryIds.map((catId) => {
                            const category = categoryOptions.find((c) => c.id === catId);
                            const details = detailsByCategory[catId] ?? [];
                            const selectedDetails = selectedDetailsMap[catId] ?? [];
                            const applyAll = selectedDetails.length === 0;

                            return (
                                <div className="voucher-category-block" key={catId}>
                                    <div className="voucher-category-block-title">{category?.name ?? catId}</div>
                                    <div className="flex align-items-center mb-2">
                                        <Checkbox
                                            id={`apply-all-${catId}`}
                                            checked={applyAll}
                                            onChange={(e) => toggleApplyAll(catId, e.target.checked)}
                                        >
                                            Áp dụng tất cả
                                        </Checkbox>
                                    </div>
                                    <div className="voucher-category-detail-list">
                                        {details.map((detail) => (
                                            <div className="flex align-items-center" key={detail.id}>
                                                <Checkbox
                                                    id={`detail-${detail.id}`}
                                                    checked={selectedDetails.includes(detail.id)}
                                                    onChange={(e) =>
                                                        toggleDetailChecked(catId, detail.id, e.target.checked)
                                                    }
                                                >
                                                    {detail.name}
                                                </Checkbox>
                                            </div>
                                        ))}
                                        {details.length === 0 && (
                                            <div className="voucher-category-detail-empty">Không có danh mục con</div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
        </AppForm>
    );
}

export default VoucherDetail;
