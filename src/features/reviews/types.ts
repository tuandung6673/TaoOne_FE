export class ProductCommentForm {
    product_id: string = "";
    name: string = "";
    phone: string = "";
    content: string = "";
    rating: number = 5;
}

export interface ProductCommentItem {
    id: string;
    product_id: string;
    product_name?: string;
    name: string;
    phone: string;
    content: string;
    rating: number;
    status: number;
    created_at: string;
    is_verified?: boolean;
}

export interface ProductCommentSummary {
    average_rating: number;
    total_count: number;
    comments: ProductCommentItem[];
}
