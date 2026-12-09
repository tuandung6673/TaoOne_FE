import { HomeOutlined, RightOutlined } from "@ant-design/icons";
import { Breadcrumb } from "antd";

export interface BreadcrumbEntry {
    label?: string;
    url?: string;
    onClick?: () => void;
}

interface Props {
    items: BreadcrumbEntry[];
    // Đường dẫn của biểu tượng ngôi nhà; để trống thì không bấm được.
    homeUrl?: string;
}

// Đường dẫn phân cấp đầu trang. Kiểu dáng ở shared/styles/_antd.scss.
function AppBreadcrumb({ items, homeUrl }: Props) {
    return (
        <Breadcrumb
            className="app-breadcrumb"
            separator={<RightOutlined />}
            items={[
                { title: <HomeOutlined />, href: homeUrl || undefined },
                ...items.map(({ label, url, onClick }) => ({
                    title: label,
                    href: url,
                    onClick,
                    className: onClick ? "app-breadcrumb-action" : undefined,
                })),
            ]}
        />
    );
}

export default AppBreadcrumb;
