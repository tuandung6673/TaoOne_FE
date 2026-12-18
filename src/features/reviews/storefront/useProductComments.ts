import { useCallback, useEffect, useState } from "react";
import { reviewsApi } from "../api";
import { ProductCommentSummary } from "../types";

const EMPTY_COMMENT_SUMMARY: ProductCommentSummary = { average_rating: 0, total_count: 0, comments: [] };

export const useProductComments = (productId?: string) => {
    const [summary, setSummary] = useState<ProductCommentSummary>(EMPTY_COMMENT_SUMMARY);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        if (!productId) return;

        setLoading(true);
        try {
            const res = await reviewsApi.getProductCommentsByProduct(productId);
            setSummary(res?.data ?? EMPTY_COMMENT_SUMMARY);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { summary, loading, refresh };
};
