import queryString from "query-string";
import { useCallback, useEffect, useState } from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { useSearchParams } from "react-router-dom";
import { SORTFILTER } from "../constants";
import { BannerDetail, ItemDetail } from "../types";
import { catalogApi } from "../api";
import ProductItem from "./ProductItem";
import SortPopover from "./SortPopover";
import "./UserSearch.scss";

const SORT_OPTIONS = [
    SORTFILTER.DEFAULT,
    SORTFILTER.PRICE_ASC,
    SORTFILTER.PRICE_DESC,
];

const UserSearch = () => {
    const [queryParams] = useSearchParams();
    const filter = queryParams.get("filter");
    const [banner, setBanner] = useState<BannerDetail[]>([]);
    const [sortFilterValue, setSortFilterValue] = useState<string>("");
    const [product, setProduct] = useState<ItemDetail[]>([]);

    useEffect(() => {
        if (!filter) return;

        const fetchProduct = async () => {
            try {
                const productQueryParams = queryString.stringify({ filter });
                const productList = await catalogApi.getProductSearch(
                    productQueryParams
                );
                setProduct(productList.data);
            } catch (err) {
                console.error(err);
            }
        };

        fetchProduct();
    }, [filter, sortFilterValue]);

    useEffect(() => {
        const fetchSlides = async () => {
            try {
                const slideQueryParams = queryString.stringify({ screen: "home" });
                const slideList = await catalogApi.getSlideList(slideQueryParams);
                setBanner(slideList.data.data);
            } catch (err) {
                console.error(err);
            }
        };

        fetchSlides();
    }, []);

    const handleSortClick = useCallback((sortValue: string) => {
        setSortFilterValue(sortValue);
    }, []);

    return (
        <div className="user-search-main">
            <div className="user-search-carousel-custom">
                <Carousel
                    autoPlay={true}
                    interval={6000}
                    infiniteLoop={true}
                    showIndicators={false}
                    showThumbs={false}
                    showStatus={false}
                >
                    {banner.map((sl) => (
                        <div key={sl.id} className="user-search-slider">
                            <img src={sl.img} alt={sl.name} />
                        </div>
                    ))}
                </Carousel>
            </div>
            <div className="user-search-filter">
                <div className="user-search-filter-item">
                    <div className="user-search-filter-empty"></div>
                    <div className="user-search-filter-item-label">Từ khóa: <span className="user-search-filter-item-label-text">{filter}</span> <span className="user-search-filter-item-label-length">({product.length} sản phẩm)</span></div>
                </div>
                <div className="user-search-sort">
                    <SortPopover
                        options={SORT_OPTIONS}
                        value={sortFilterValue}
                        onChange={handleSortClick}
                        optionClassName="user-search-sort-option"
                        activeClassName="user-search-sort-active"
                    />
                </div>
            </div>
            <div className="user-search-category-wrapper">
                {product.map((category: ItemDetail) => (
                    <ProductItem
                        productItem={category}
                        key={category.id}
                    />
                ))}
            </div>
        </div>
    );
};

export default UserSearch;
