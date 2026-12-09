import { SearchOutlined } from "@ant-design/icons";
import { Button, Input } from "antd";

interface Props {
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    onSearch: () => void;
}

// Ô tìm kiếm ở đầu trang admin: nhập rồi bấm kính lúp hoặc Enter.
function SearchBox({ placeholder, value, onChange, onSearch }: Props) {
    return (
        <div className="search-btn flex">
            <Input
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onPressEnter={onSearch}
            />
            <Button icon={<SearchOutlined />} aria-label="Tìm kiếm" onClick={onSearch} />
        </div>
    );
}

export default SearchBox;
