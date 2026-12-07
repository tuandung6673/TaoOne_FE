// Swiper chỉ phát hành dạng ESM theo "exports", Jest 27 của CRA không phân giải được.
const React = require("react");
const Box = ({ children }) => React.createElement("div", null, children);

module.exports = {
    Swiper: Box,
    SwiperSlide: Box,
    A11y: {},
    Navigation: {},
    Pagination: {},
    Scrollbar: {},
};
