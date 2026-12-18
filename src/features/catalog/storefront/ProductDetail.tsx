import { ShoppingCartOutlined, ShoppingOutlined, StarFilled } from "@ant-design/icons";
import { Button, Tabs } from "antd";
import queryString from "query-string";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { useNavigate, useParams } from "react-router-dom";
import "swiper/css";
import { A11y, Navigation, Pagination, Scrollbar } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/scss/navigation";
import { CAM_KET, QUA_TANG } from "../../../core/config/storeInfo";
import { AllRouteType } from "../../../core/routing/routes";
import { ItemDetail, SubImage } from "../types";
import GiftIcon from "../assets/giftbox.png";
import saleLogo from "../assets/sale_tag_2.png";
import { catalogApi } from "../api";
import StarRating from "../../../shared/ui/StarRating";
import ProductItem from "./ProductItem";
import { useToast } from "../../../shared/ui/useToast";
import AppBreadcrumb, { BreadcrumbEntry } from "../../../shared/ui/AppBreadcrumb";
import "./ProductDetail.scss";

const REVIEWS_TAB_INDEX = 3;

const RELATED_PRODUCTS_BREAKPOINTS = {
    1200: { slidesPerView: 4, spaceBetween: 25 },
    768: { slidesPerView: 3, spaceBetween: 20 },
    0: { slidesPerView: 2, spaceBetween: 15 },
};

const LIST_IMAGE_BREAKPOINTS = {
    1200: { slidesPerView: 5 },
    576: { slidesPerView: 4 },
    0: { slidesPerView: 3 },
};

const SWIPER_MODULES = [Navigation, Pagination, Scrollbar, A11y];

const formatNumber = (number: number) => new Intl.NumberFormat("de-DE").format(number);

const parseSizes = (size?: string) =>
    size ? size.split(",").map((s) => s.trim()) : [];

// Dữ liệu sản phẩm gửi ra ngoài khi khách bấm "Thêm giỏ hàng".
export interface AddedProduct {
    id: string;
    name: string;
    price: number;
    salePrice: number;
    img: string;
    quantity: number;
    category_code?: string;
    category_detail_name?: string;
    size?: string;
}

// Phần thuộc feature khác được `app` truyền vào, catalog không import chúng.
interface Props {
    onAddToCart: (product: AddedProduct) => void;
    rating: { average_rating: number; total_count: number };
    renderReviews: (productId?: string) => ReactNode;
    renderLeadForm: (productName: string) => ReactNode;
}

function ProductDetail({ onAddToCart, rating, renderReviews, renderLeadForm }: Props) {
    const toast = useToast();
    const navigate = useNavigate();
    const [detailData, setDetailData] = useState<ItemDetail>(new ItemDetail());
    const [relatedProducts, setRelatedProducts] = useState<ItemDetail[]>([]);
    const [mainImage, setMainImage] = useState<string>();
    const [selectedSize, setSelectedSize] = useState<string>("");
    const { categoryName, itemId } = useParams();
    const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbEntry[]>([]);
    const [activeTabIndex, setActiveTabIndex] = useState(0);

    const categoryBreadcrumbItems = useMemo(
        () => [
            {
                label: "Apple Watch",
                name: "watch",
                visible: AllRouteType.watch === categoryName,
                url: "/" + AllRouteType.watch,
            },
            {
                label: "iPad",
                name: "ipad",
                visible: AllRouteType.ipad === categoryName,
                url: "/" + AllRouteType.ipad,
            },
            {
                label: "Macbook",
                name: "macbook",
                visible: AllRouteType.macbook === categoryName,
                url: "/" + AllRouteType.macbook,
            },
            {
                label: "Airpod",
                name: "airpod",
                visible: AllRouteType.airpods === categoryName,
                url: "/" + AllRouteType.airpods,
            },
            {
                label: "Phụ kiện",
                name: "accessories",
                visible: AllRouteType.accessories === categoryName,
                url: "/" + AllRouteType.accessories,
            },
        ],
        [categoryName]
    );

    const sizeOptions = useMemo(() => parseSizes(detailData.size), [detailData.size]);
    const salePercent = useMemo(() => {
        if (!detailData.price) return 0;
        return Math.round((1 - detailData.salePrice / detailData.price) * 100);
    }, [detailData.price, detailData.salePrice]);

    useEffect(() => {
        setActiveTabIndex(0);
    }, [itemId]);

    const handleViewReviews = useCallback(() => {
        setActiveTabIndex(REVIEWS_TAB_INDEX);
        document.querySelector(".product2")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    useEffect(() => {
        if (!itemId) return;

        const fetchProductDetail = async () => {
            try {
                const { data } = await catalogApi.getProductDetail(itemId);
                setDetailData(data);
                setMainImage(data.img);

                const sizes = parseSizes(data.size);
                if (sizes.length > 0) {
                    setSelectedSize(sizes[0]);
                }

                if (data.id) {
                    const related = await catalogApi.getRelatedProducts(data.id);
                    setRelatedProducts(related.data);
                }
            } catch (err) {
                console.error(err);
            }
        };

        fetchProductDetail();
        window.scrollTo(0, 0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [itemId]);

    useEffect(() => {
        const newBreadcrumbItems: BreadcrumbEntry[] = [
            ...categoryBreadcrumbItems.filter((item) => item.visible),
            {
                label: detailData.category_detail_name,
                onClick: () => {
                    navigate(
                        `/${detailData.category_code}?ctgDetail=${detailData.category_detail_id}`
                    );
                },
            },
        ];
        setBreadcrumbItems(newBreadcrumbItems);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [detailData, categoryBreadcrumbItems]);

    const changeImage = useCallback((item: SubImage) => {
        setMainImage(item.imgSource);
    }, []);

    const buynow = useCallback(() => {
        const queryParams = selectedSize
            ? "?" + queryString.stringify({ size: selectedSize })
            : "";
        navigate(`/thanh-toan/${itemId}${queryParams}`);
    }, [navigate, itemId, selectedSize]);

    const bagnow = useCallback(() => {
        if (!detailData.id) return;

        onAddToCart({
            id: detailData.id,
            name: detailData.name || "",
            price: detailData.price,
            salePrice: detailData.salePrice,
            img: detailData.img || "",
            quantity: 1,
            category_code: detailData.category_code,
            category_detail_name: detailData.category_detail_name,
            size: selectedSize,
        });

        toast.show({
            severity: "success",
            summary: "Thành công",
            detail: "Đã thêm sản phẩm vào giỏ hàng!",
        });
    }, [detailData.id, detailData.name, detailData.price, detailData.salePrice, detailData.img, detailData.category_code, detailData.category_detail_name, onAddToCart, selectedSize, toast]);

    return (
        <div className="product">
            <div className="product1">
                <div className="product_up">
                    <div className="breadcrumb_mb p-0">
                        <AppBreadcrumb items={breadcrumbItems} homeUrl="/" />
                    </div>
                    <div className="product_left">
                        <div className="product_left2">
                            {detailData.img && (
                                <Zoom>
                                    <img
                                        className="product_image"
                                        src={mainImage}
                                        alt={detailData.name}
                                        loading="eager"
                                    />
                                </Zoom>
                            )}
                            {detailData.price !== detailData.salePrice && (
                                <div>
                                    <img
                                        className="sale_logo"
                                        src={saleLogo}
                                        alt="logo"
                                    />
                                    <span className="sale_percent">
                                        -{salePercent}%
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="list_image">
                            <Swiper
                                spaceBetween={20}
                                slidesPerView={5}
                                breakpoints={LIST_IMAGE_BREAKPOINTS}
                                modules={SWIPER_MODULES}
                            >
                                {detailData.listImages?.map((item, index) => (
                                    <SwiperSlide
                                        onClick={() => changeImage(item)}
                                        key={index}
                                    >
                                        <img src={item.imgSource} alt="" />
                                    </SwiperSlide>
                                ))}
                            </Swiper>
                        </div>
                    </div>
                    <div className="product_right">
                        <div className="breadcrumb">
                            <AppBreadcrumb items={breadcrumbItems} homeUrl="/" />
                        </div>
                        {detailData.name && (
                            <div className="product_name">
                                {detailData.name}
                            </div>
                        )}
                        <div className="product_rating" onClick={handleViewReviews}>
                            <StarRating value={rating.average_rating} size={14} />
                            {rating.total_count > 0 ? (
                                <>
                                    <span className="product_rating_score">{rating.average_rating.toFixed(1)}</span>
                                    <span className="product_rating_count">({rating.total_count} đánh giá)</span>
                                </>
                            ) : (
                                <span className="product_rating_count">Chưa có đánh giá — Hãy là người đầu tiên</span>
                            )}
                        </div>
                        {detailData.price && detailData.salePrice && (
                            <div>
                                <span className="sale_price">
                                    {formatNumber(detailData.salePrice)}đ
                                </span>
                                <span className="price">
                                    {formatNumber(detailData.price)}đ
                                </span>
                            </div>
                        )}
                        {sizeOptions.length > 0 && (
                            <div className="product_size">
                                Phiên bản:
                                {sizeOptions.map((size) => (
                                    <span
                                        key={size}
                                        className={`product_size_item ${selectedSize === size ? "active" : ""}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </span>
                                ))}
                            </div>
                        )}
                        <div className="product_action">
                            <div className="cart" onClick={buynow}>
                                <Button type="primary" block className="shop-btn" icon={<ShoppingCartOutlined />}>
                                    Mua ngay
                                </Button>
                            </div>
                            <div className="bag" onClick={bagnow}>
                                <Button type="primary" block className="shop-btn" icon={<ShoppingOutlined />}>
                                    Thêm giỏ hàng
                                </Button>
                            </div>
                        </div>
                        <div className="status">
                            {CAM_KET.map((item) => (
                                <div className="status_item" key={item}>
                                    <StarFilled className="status_icon" />
                                    <span className="status_value">{item}</span>
                                </div>
                            ))}
                        </div>
                        <div className="gift">
                            <div className="gift_header">
                                <span>
                                    <img
                                        className="gift_icon"
                                        src={GiftIcon}
                                        alt=""
                                    />
                                </span>
                                <span>Quà tặng</span>
                            </div>
                            {QUA_TANG.map((item) => (
                                <div key={item}>- {item}</div>
                            ))}
                        </div>
                        <div className="lead_form_section">
                            <div className="lead_form_title">Đăng ký nhận ưu đãi</div>
                            {renderLeadForm(detailData.name || "")}
                        </div>
                    </div>
                </div>
            </div>

            <div className="product2">
                <div className="product_down">
                    <Tabs
                        className="product-tabs"
                        centered
                        // Chỉ dựng nội dung của tab đang mở, như trước.
                        destroyOnHidden
                        activeKey={String(activeTabIndex)}
                        onChange={(key) => setActiveTabIndex(Number(key))}
                        items={[
                            {
                                key: "0",
                                label: "Mô tả",
                                children: (
                                    <div
                                        className="descrip"
                                        dangerouslySetInnerHTML={{
                                            __html: detailData.description || "",
                                        }}
                                    ></div>
                                ),
                            },
                            {
                                key: "1",
                                label: "Thông số kĩ thuật",
                                children: (
                                    <div
                                        className="descrip"
                                        dangerouslySetInnerHTML={{
                                            __html: detailData.specs || "",
                                        }}
                                    ></div>
                                ),
                            },
                            {
                                key: "2",
                                label: "Sản phẩm tương tự",
                                children: relatedProducts.length > 0 && (
                                    <div className="related_products">
                                        <div className="related_inner">
                                            <Swiper
                                                breakpoints={RELATED_PRODUCTS_BREAKPOINTS}
                                                modules={SWIPER_MODULES}
                                            >
                                                {relatedProducts.map((item: ItemDetail, index: number) => (
                                                    <SwiperSlide key={index}>
                                                        <ProductItem productItem={item} />
                                                    </SwiperSlide>
                                                ))}
                                            </Swiper>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: String(REVIEWS_TAB_INDEX),
                                label: `Đánh giá (${rating.total_count})`,
                                children: renderReviews(detailData.id),
                            },
                        ]}
                    />
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
