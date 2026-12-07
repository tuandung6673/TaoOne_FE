import { useNavigate } from "react-router";
import { useRef } from "react";
import { ItemDetail } from "../types";
import "./ProductItem.scss";

interface Props {
    productItem: ItemDetail;
}

function ProductItem({ productItem }: Props) {
    const navigate = useNavigate();
    const touchStartTime = useRef<number>(0);
    const touchStartPosition = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
    
    const directProductDetail = (productItem: ItemDetail) => {
        navigate(`/${productItem.category_code}/${productItem.id}`)
    }

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartTime.current = Date.now();
        const touch = e.touches[0];
        touchStartPosition.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const touchEndTime = Date.now();
        const touchDuration = touchEndTime - touchStartTime.current;
        
        // Only navigate if it's a quick tap (not a long press or swipe)
        if (touchDuration < 300) {
            const touch = e.changedTouches[0];
            const deltaX = Math.abs(touch.clientX - touchStartPosition.current.x);
            const deltaY = Math.abs(touch.clientY - touchStartPosition.current.y);
            
            // Only navigate if it's not a swipe (small movement)
            if (deltaX < 10 && deltaY < 10) {
                directProductDetail(productItem);
            }
        }
    };

    const handleClick = (e: React.MouseEvent) => {
        // For mouse clicks, always navigate
        directProductDetail(productItem);
    };

    return (
        <div
            className="product-item-card"
            onClick={handleClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {productItem.price !== productItem.salePrice && (
                <span className="product-item-sale-percent">
                    -{((1 - productItem.salePrice / productItem.price) * 100).toFixed(0)}%
                </span>
            )}
            <div className="product-item-card-img">
                <img src={productItem.img} alt={productItem.name} />
            </div>
            <p className="product-item-card-name">{productItem.name}</p>
            <div className="product-item-card-price">
                <span className="product-item-price-sale">
                    {productItem.salePrice.toLocaleString("vi-VN")}đ
                </span>
                {productItem.price !== productItem.salePrice && (
                    <span className="product-item-price-original">
                        {productItem.price.toLocaleString("vi-VN")}đ
                    </span>
                )}
            </div>
        </div>
    );
}

export default ProductItem;
