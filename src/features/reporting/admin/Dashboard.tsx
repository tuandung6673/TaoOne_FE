import {
    ArrowRightOutlined,
    BookOutlined,
    CalendarOutlined,
    CommentOutlined,
    EyeInvisibleOutlined,
    EyeOutlined,
    ShoppingCartOutlined,
    WalletOutlined
} from "@ant-design/icons";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import queryString from "query-string";
import { useCallback, useEffect, useMemo, useState } from "react";
import { reportingApi } from "../api";
import "./Dashboard.scss";
import TrendPieChart, { TrendItem } from "./TrendPieChart";
import { formatCurrency, formatDateParam } from "../../../shared/utils/format";

const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const lastDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

// Dự án bắt đầu bán hàng thực tế từ tháng 4/2024 — không có dữ liệu trước mốc này.
const PROJECT_START_MONTH = new Date(2024, 3, 1);

const MONTH_FORMAT = "[Tháng] M/YYYY";

interface TrendDashboardData {
    productLine: TrendItem[];
    size: TrendItem[];
    color: TrendItem[];
    material: TrendItem[];
}

const EMPTY_TREND: TrendDashboardData = {
    productLine: [],
    size: [],
    color: [],
    material: []
};

interface StatsData {
    orderCount: number;
    revenue: number;
    newsCount: number;
    adviseCount: number;
}

const EMPTY_STATS: StatsData = {
    orderCount: 0,
    revenue: 0,
    newsCount: 0,
    adviseCount: 0
};

function Dashboard() {
    const [trend, setTrend] = useState<TrendDashboardData>(EMPTY_TREND);
    const [loadingTrend, setLoadingTrend] = useState(false);
    const [stats, setStats] = useState<StatsData>(EMPTY_STATS);
    const [loadingStats, setLoadingStats] = useState(false);
    const [showRevenue, setShowRevenue] = useState(false);
    const now = new Date();
    const [fromMonth, setFromMonth] = useState<Date>(PROJECT_START_MONTH);
    const [toMonth, setToMonth] = useState<Date>(now);

    const statCards = useMemo(() => [
        { key: "order", label: "Đơn hàng", value: String(stats.orderCount), icon: <ShoppingCartOutlined /> },
        {
            key: "revenue",
            label: "Doanh thu",
            value: showRevenue ? formatCurrency(stats.revenue) : "••••••••",
            icon: <WalletOutlined />
        },
        { key: "news", label: "Tin tức", value: String(stats.newsCount), icon: <BookOutlined /> },
        { key: "advise", label: "Tư vấn", value: String(stats.adviseCount), icon: <CommentOutlined /> }
    ], [stats, showRevenue]);

    const toggleShowRevenue = useCallback(() => {
        setShowRevenue((prev) => !prev);
    }, []);

    useEffect(() => {
        const queryParams = queryString.stringify({
            fromDate: formatDateParam(firstDayOfMonth(fromMonth)),
            toDate: formatDateParam(lastDayOfMonth(toMonth))
        });

        const fetchTrend = async () => {
            setLoadingTrend(true);
            try {
                const res = await reportingApi.getTrendDashboard(queryParams);
                setTrend(res?.data ?? EMPTY_TREND);
            } catch (err) {
                setTrend(EMPTY_TREND);
            } finally {
                setLoadingTrend(false);
            }
        };

        const fetchStats = async () => {
            setLoadingStats(true);
            try {
                const res = await reportingApi.getStats(queryParams);
                setStats(res?.data ?? EMPTY_STATS);
            } catch (err) {
                setStats(EMPTY_STATS);
            } finally {
                setLoadingStats(false);
            }
        };

        fetchTrend();
        fetchStats();
    }, [fromMonth, toMonth]);

    return (
        <div className="wrapper dashboard-admin">
            <div className="header">
                {/* <BreadCrumb model={breadcrumbItems} home={home} /> */}
                {/* <div className="grid">
                    <div className="col-6 header-left flex">
                        <div className="empty"></div>
                        <div className="main-title flex align-items-center ml-2">Dashboard</div>
                    </div>
                </div> */}
            </div>

            <div className="dashboard-filter-bar flex align-items-center flex-wrap gap-4">
                <div className="dashboard-filter-heading flex align-items-center">
                    <CalendarOutlined />
                    <span>Khoảng thời gian</span>
                </div>
                <div className="dashboard-filter-field">
                    <label className="dashboard-filter-label">Từ tháng</label>
                    <DatePicker
                        picker="month"
                        className="app-picker"
                        value={dayjs(fromMonth)}
                        onChange={(value) => value && setFromMonth(value.startOf("month").toDate())}
                        format={MONTH_FORMAT}
                        minDate={dayjs(PROJECT_START_MONTH)}
                        maxDate={dayjs(toMonth)}
                        allowClear={false}
                        suffixIcon={<CalendarOutlined />}
                    />
                </div>
                <ArrowRightOutlined className="dashboard-filter-arrow" />
                <div className="dashboard-filter-field">
                    <label className="dashboard-filter-label">Đến tháng</label>
                    <DatePicker
                        picker="month"
                        className="app-picker"
                        value={dayjs(toMonth)}
                        onChange={(value) => value && setToMonth(value.startOf("month").toDate())}
                        format={MONTH_FORMAT}
                        minDate={dayjs(fromMonth < PROJECT_START_MONTH ? PROJECT_START_MONTH : fromMonth)}
                        allowClear={false}
                        suffixIcon={<CalendarOutlined />}
                    />
                </div>
            </div>

            <div className="card">
                {loadingStats ? (
                    <div className="dashboard-loading">Đang tải dữ liệu...</div>
                ) : (
                    <div className="grid">
                        {statCards.map((stat) => (
                            <div className="col-12 md:col-3" key={stat.key}>
                                <div className="dashboard-stat-card flex align-items-center">
                                    <span className="dashboard-stat-icon">{stat.icon}</span>
                                    <div className="ml-3 flex-1">
                                        <div className="dashboard-stat-value flex align-items-center">
                                            <span>{stat.value}</span>
                                            {stat.key === "revenue" && (
                                                <span className="dashboard-stat-eye" onClick={toggleShowRevenue}>
                                                    {showRevenue ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                                                </span>
                                            )}
                                        </div>
                                        <div className="dashboard-stat-label">{stat.label}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="card">
                {loadingTrend ? (
                    <div className="dashboard-loading">Đang tải dữ liệu...</div>
                ) : (
                    <div className="grid">
                        <div className="col-12 md:col-6">
                            <TrendPieChart title="Dòng sản phẩm" data={trend.productLine} />
                        </div>
                        <div className="col-12 md:col-6">
                            <TrendPieChart title="Kích thước" data={trend.size} />
                        </div>
                        <div className="col-12 md:col-6">
                            <TrendPieChart title="Màu sắc" data={trend.color} />
                        </div>
                        <div className="col-12 md:col-6">
                            <TrendPieChart title="Chất liệu" data={trend.material} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
