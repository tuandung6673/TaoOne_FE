import { useParams } from "react-router-dom";
import { ProductDetail } from "../../features/catalog";
import { LeadForm } from "../../features/marketing";
import { ProductCommentSection, useProductComments } from "../../features/reviews";
import { useCart } from "../../features/sales";

// Ghép trang chi tiết sản phẩm từ catalog, reviews, marketing và sales.
function ProductDetailPage() {
    const { itemId } = useParams();
    const { addToCart } = useCart();
    const { summary, loading, refresh } = useProductComments(itemId);

    return (
        <ProductDetail
            onAddToCart={addToCart}
            rating={summary}
            renderLeadForm={(productName) => <LeadForm source={productName} />}
            renderReviews={(productId) => (
                <ProductCommentSection
                    productId={productId}
                    summary={summary}
                    loading={loading}
                    onCommentPosted={refresh}
                />
            )}
        />
    );
}

export default ProductDetailPage;
