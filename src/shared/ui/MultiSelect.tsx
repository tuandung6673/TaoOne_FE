import { Checkbox, Select } from "antd";

interface Option {
    label: string;
    value: string;
}

interface Props {
    // value và onChange do Form.Item cấp khi dùng trong form.
    value?: string[];
    options: Option[];
    onChange?: (value: string[]) => void;
    placeholder?: string;
    className?: string;
}

// Ô chọn nhiều giá trị, hiện dạng chip, đầu danh sách có ô "Chọn tất cả".
function MultiSelect({ value = [], options, onChange, placeholder, className }: Props) {
    const selectedCount = options.filter((option) => value.includes(option.value)).length;

    return (
        <Select
            mode="multiple"
            showSearch={false}
            className={className}
            value={value}
            options={options}
            onChange={onChange}
            placeholder={placeholder}
            menuItemSelectedIcon={null}
            optionRender={(option) => (
                // Ô tích chỉ để nhìn; bấm cả dòng mới chọn.
                <Checkbox checked={value.includes(option.value as string)} tabIndex={-1} style={{ pointerEvents: "none" }}>
                    {option.label}
                </Checkbox>
            )}
            popupRender={(menu) => (
                <>
                    {options.length > 0 && (
                        <div className="multi-select-all" onMouseDown={(e) => e.preventDefault()}>
                            <Checkbox
                                checked={selectedCount === options.length}
                                indeterminate={selectedCount > 0 && selectedCount < options.length}
                                onChange={(e) => onChange?.(e.target.checked ? options.map((option) => option.value) : [])}
                            >
                                Chọn tất cả
                            </Checkbox>
                        </div>
                    )}
                    {menu}
                </>
            )}
        />
    );
}

export default MultiSelect;
