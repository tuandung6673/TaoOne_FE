import { Editor, IAllProps } from "@tinymce/tinymce-react";

interface RichTextFieldProps {
    value?: string;
    onChange?: (value: string) => void;
    init: IAllProps["init"];
}

// Trình soạn thảo TinyMCE dùng được trong Form.Item.
function RichTextField({ value, onChange, init }: RichTextFieldProps) {
    return (
        <Editor
            apiKey={process.env.REACT_APP_TINY_KEY}
            value={value ?? ""}
            init={init}
            onEditorChange={(content) => onChange?.(content)}
        />
    );
}

export default RichTextField;
