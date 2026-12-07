import { formatDate, formatDateParam, formatNumber } from "./format";
import { isValidPhone } from "./phone";

test("isValidPhone", () => {
    expect(isValidPhone("0343.986.324")).toBe(true);
    expect(isValidPhone("+84 343 986 324")).toBe(true);
    expect(isValidPhone("1234567")).toBe(false);
    expect(isValidPhone("abc")).toBe(false);
});

test("định dạng số và ngày", () => {
    expect(formatNumber(8000000)).toBe("8.000.000");
    expect(formatDate(null)).toBe("");
    expect(formatDate("khong-phai-ngay")).toBe("khong-phai-ngay");
    expect(formatDateParam(new Date(2026, 0, 5))).toBe("2026-01-05");
});
