import { CalendarOutlined } from "@ant-design/icons";
import { Button, Checkbox, DatePicker, Input, Radio } from "antd";
import dayjs, { Dayjs } from "dayjs";
import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VoucherModel } from "../types";
import { salesApi } from "../api";
import { formatDateParam } from "../../../shared/utils/format";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb from "../../../shared/ui/AppBreadcrumb";
import MultiSelect from "../../../shared/ui/MultiSelect";
import { intKeyFilter } from "../../../shared/utils/intKeyFilter";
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

    const [formData, setFormData] = useState<VoucherModel>(new VoucherModel());
    const [dateRange, setDateRange] = useState<(Date | null)[] | null>(null);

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
            setFormData(detail);
            if (detail.start_date && detail.end_date) {
                setDateRange([new Date(detail.start_date), new Date(detail.end_date)]);
            }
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
    }, [fetchCategoryDetails, toast]);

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

    const handleChange = useCallback((e: { target: { name?: string; value?: any; checked?: boolean } }) => {
        const { name, checked, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name as string]: value != null ? value : checked ? 1 : 0
        }));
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
        if (!formData.code.trim() || !formData.name.trim()) {
            toast.show({
                severity: "warn",
                summary: "Thiếu thông tin",
                detail: "Vui lòng nhập Code và Tên voucher",
                life: 2000
            });
            return;
        }

        if (!dateRange || !dateRange[0] || !dateRange[1]) {
            toast.show({
                severity: "warn",
                summary: "Thiếu thông tin",
                detail: "Vui lòng chọn thời gian hiệu lực",
                life: 2000
            });
            return;
        }

        const data: any = {
            ...formData,
            start_date: formatDateParam(dateRange[0]),
            end_date: formatDateParam(dateRange[1]),
            categories:
                formData.apply_scope === "category"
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
    }, [formData, dateRange, selectedCategoryIds, voucherId, toast, selectedDetailsMap, navigate]);

    return (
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
                            <Button type="primary" onClick={handleSubmit}>Lưu</Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card voucher-form-card">
                <div className="voucher-section-title">A. Thông tin cơ bản</div>
                <div className="grid">
                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Code</label>
                        <Input
                            name="code"
                            className="w-full"
                            value={formData.code}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="col-12 md:col-8">
                        <label className="voucher-label">Tên voucher</label>
                        <Input
                            name="name"
                            className="w-full"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="col-12">
                        <label className="voucher-label">Loại giảm giá</label>
                        <div className="flex gap-4 mt-2">
                            <Radio
                                id="discount_percent"
                                name="discount_type"
                                checked={formData.discount_type === "percent"}
                                onChange={() => setFormData((prev) => ({ ...prev, discount_type: "percent" }))}
                            >
                                Giảm theo %
                            </Radio>
                            <Radio
                                id="discount_amount"
                                name="discount_type"
                                checked={formData.discount_type === "amount"}
                                onChange={() => setFormData((prev) => ({ ...prev, discount_type: "amount" }))}
                            >
                                Giảm theo số tiền
                            </Radio>
                        </div>
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">
                            {formData.discount_type === "percent" ? "Giá trị giảm (%)" : "Giá trị giảm (VNĐ)"}
                        </label>
                        <Input
                            name="discount_value"
                            {...intKeyFilter}
                            className="w-full"
                            value={String(formData.discount_value)}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, discount_value: Number(e.target.value) || 0 }))
                            }
                        />
                    </div>

                    {formData.discount_type === "percent" && (
                        <div className="col-12 md:col-4">
                            <label className="voucher-label">Giảm tối đa (VNĐ)</label>
                            <Input
                                {...intKeyFilter}
                                className="w-full"
                                value={formData.max_discount_amount != null ? String(formData.max_discount_amount) : ""}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        max_discount_amount: e.target.value ? Number(e.target.value) : null
                                    }))
                                }
                                placeholder="Không giới hạn"
                            />
                        </div>
                    )}

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giá trị đơn tối thiểu (VNĐ)</label>
                        <Input
                            {...intKeyFilter}
                            className="w-full"
                            value={formData.min_order_amount != null ? String(formData.min_order_amount) : ""}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    min_order_amount: e.target.value ? Number(e.target.value) : null
                                }))
                            }
                            placeholder="Không yêu cầu"
                        />
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Thời gian hiệu lực</label>
                        <DatePicker.RangePicker
                            className="app-picker w-full"
                            value={dateRange?.[0] && dateRange[1] ? [dayjs(dateRange[0]), dayjs(dateRange[1])] : null}
                            onChange={(values) =>
                                setDateRange(values ? values.map((value) => (value as Dayjs).startOf("day").toDate()) : null)
                            }
                            format="DD/MM/YYYY"
                            separator="-"
                            placeholder={["", ""]}
                            inputReadOnly
                            allowClear={false}
                            suffixIcon={<CalendarOutlined />}
                        />
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giới hạn tổng lượt dùng</label>
                        <Input
                            {...intKeyFilter}
                            className="w-full"
                            value={formData.usage_limit != null ? String(formData.usage_limit) : ""}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    usage_limit: e.target.value ? Number(e.target.value) : null
                                }))
                            }
                            placeholder="Không giới hạn"
                        />
                    </div>

                    <div className="col-12 md:col-4">
                        <label className="voucher-label">Giới hạn lượt dùng/khách (SĐT)</label>
                        <Input
                            {...intKeyFilter}
                            className="w-full"
                            value={formData.usage_limit_per_user != null ? String(formData.usage_limit_per_user) : ""}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    usage_limit_per_user: e.target.value ? Number(e.target.value) : null
                                }))
                            }
                            placeholder="Không giới hạn"
                        />
                    </div>

                    <div className="col-12 md:col-4 flex align-items-end">
                        <Checkbox
                            id="status"
                            name="status"
                            onChange={handleChange}
                            checked={formData.status === 1}
                        >
                            Kích hoạt voucher
                        </Checkbox>
                    </div>
                </div>
            </div>

            <div className="card voucher-form-card">
                <div className="voucher-section-title">B. Phạm vi áp dụng</div>
                <div className="flex gap-4 mb-3">
                    <Radio
                        id="scope_all"
                        name="apply_scope"
                        checked={formData.apply_scope === "all"}
                        onChange={() => setFormData((prev) => ({ ...prev, apply_scope: "all" }))}
                    >
                        Áp dụng toàn bộ sản phẩm
                    </Radio>
                    <Radio
                        id="scope_category"
                        name="apply_scope"
                        checked={formData.apply_scope === "category"}
                        onChange={() => setFormData((prev) => ({ ...prev, apply_scope: "category" }))}
                    >
                        Áp dụng theo danh mục
                    </Radio>
                </div>

                {formData.apply_scope === "category" && (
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
    );
}

export default VoucherDetail;
