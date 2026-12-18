// Quy đổi giữa offSet (backend) và số trang tính từ 1 (antd Pagination).

export const offsetToPage = (offset: number, pageSize: number) =>
    Math.floor(offset / pageSize) + 1;

// Đổi số dòng mỗi trang thì quay về đầu danh sách.
export const pageToOffset = (page: number, pageSize: number, currentPageSize: number) =>
    pageSize === currentPageSize ? (page - 1) * pageSize : 0;

// offSet vượt quá tổng số bản ghi thì trả về offSet của trang cuối.
export const clampOffset = (offset: number, pageSize: number, total: number) =>
    total > 0 && offset >= total ? Math.floor((total - 1) / pageSize) * pageSize : offset;
