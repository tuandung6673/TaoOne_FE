import { ClipboardEvent, FormEvent } from "react";

// Chỉ cho gõ hoặc dán chữ số và dấu trừ vào ô số nguyên.
const INTEGER_CHARS = /^[\d-]*$/;

export const intKeyFilter = {
    onBeforeInput: (e: FormEvent<HTMLInputElement>) => {
        const { data } = e.nativeEvent as InputEvent;
        if (data && !INTEGER_CHARS.test(data)) e.preventDefault();
    },
    onPaste: (e: ClipboardEvent<HTMLInputElement>) => {
        if (!INTEGER_CHARS.test(e.clipboardData.getData("text"))) e.preventDefault();
    },
};
