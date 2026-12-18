import {
    BorderOutlined,
    CheckOutlined,
    CompassOutlined,
    DislikeFilled,
    DollarOutlined,
    GlobalOutlined,
    HeartFilled,
    SafetyCertificateOutlined,
    SafetyOutlined,
    SearchOutlined,
    ThunderboltFilled,
    ToolOutlined,
    WifiOutlined,
} from "@ant-design/icons";
import { useEffect } from "react";
import { CAM_KET, QUA_TANG, SOCIAL_LINKS } from "../../../core/config/storeInfo";
import LeadForm from "./LeadForm";
import "./PromoAppleWatch4.scss";

const PAIN_POINTS = [
    {
        icon: <DollarOutlined />,
        title: "Không muốn bỏ hơn chục triệu",
        desc: "Apple Watch mới giá từ 7–10 triệu, quá cao cho nhu cầu cơ bản.",
    },
    {
        icon: <WifiOutlined />,
        title: "Chỉ cần những tính năng thiết yếu",
        desc: "Theo dõi sức khoẻ, nhận thông báo, tập luyện — không cần tính năng dư thừa.",
    },
    {
        icon: <DislikeFilled />,
        title: "Ngại mua hàng cũ không rõ nguồn",
        desc: "Sợ pin kém, lỗi vặt, bảo hành mập mờ, mua xong không có ai hỗ trợ.",
    },
];

const BENEFITS = [
    { icon: <BorderOutlined />, title: "Màn hình lớn, rõ ràng", desc: "Hiển thị thông tin trực quan, dễ đọc ngay trên cổ tay." },
    { icon: <HeartFilled />, title: "Theo dõi sức khỏe toàn diện", desc: "Nhịp tim, vận động, giấc ngủ — mọi thứ một nơi." },
    { icon: <ThunderboltFilled />, title: "Kết nối thông minh", desc: "Nhận cuộc gọi, tin nhắn, thông báo trực tiếp trên đồng hồ." },
    { icon: <SafetyCertificateOutlined />, title: "Thiết kế vẫn rất hiện đại", desc: "Series 4 không lỗi thời — vẫn đẹp, vẫn sang, vẫn ổn định." },
];

const TIKTOK_EMBEDS: { videoId: string; embedUrl: string }[] = [
    { videoId: "1", embedUrl: "https://www.youtube.com/embed/b0QI6H4Gjuc" },
    { videoId: "2", embedUrl: "https://www.youtube.com/embed/3wf4NscVtc4" },
    { videoId: "3", embedUrl: "https://www.youtube.com/embed/7NzKntOXvXQ" },
];

const PAIR_GUIDE_YT_EMBED = "https://www.youtube.com/embed/XJwem3xE_k0";

const CUSTOMER_FEEDBACK = [
    {
        stars: "★★★★★",
        quote: "Lần đầu dùng Apple Watch, shop hướng dẫn ghép iPhone từng bước. Máy đẹp, pin xài cả ngày ổn.",
        author: "Anh Minh — TP.HCM",
    },
    {
        stars: "★★★★★",
        quote: "Giao nhanh, được kiểm tra trước khi trả tiền. Series 4 đúng như mô tả, không phải lo hàng dựng.",
        author: "Chị Hương — Đà Nẵng",
    },
    {
        stars: "★★★★★",
        quote: "Tư vấn thật chứ không ép mua. Mua xong vẫn nhắn hỏi thăm — cảm giác an tâm.",
        author: "Bạn Kiên — Hà Nội",
    },
];

const PROMISE_ITEMS = [
    { icon: <CheckOutlined />, title: "Cam kết đúng mô tả", desc: "Hàng thực tế đúng như mô tả, không nói quá." },
    { icon: <SearchOutlined />, title: "Bao test – bao kiểm tra", desc: "Kiểm tra kỹ trước khi giao, pin tốt, mượt mà." },
    { icon: <ToolOutlined />, title: "Hỗ trợ đổi nếu lỗi phần cứng", desc: "Phát sinh lỗi phần cứng sẽ được hỗ trợ đổi máy." },
    { icon: <CompassOutlined />, title: "Tư vấn đúng nhu cầu", desc: "Không ép mua — tư vấn thật sự phù hợp ngân sách bạn." },
];

function scrollToForm() {
    const el = document.getElementById("cta-form");
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function PromoAppleWatch4() {
    useEffect(() => {
        const prev = document.title;
        document.title = "Apple Watch Series 4 Giá Tốt | TáoOne";
        return () => { document.title = prev; };
    }, []);

    return (
        <div className={"promo-aw4-page"}>

            {/* ── HERO ── */}
            <section className={"promo-aw4-hero"}>
                <div className={"promo-aw4-hero-overlay"} />
                <div className={"promo-aw4-hero-inner"}>
                    <div className={"promo-aw4-hero-text"}>
                        <div className={"promo-aw4-hero-badge"}>Số lượng giới hạn • Không còn sản xuất mới</div>
                        <h1 className={"promo-aw4-hero-h1"}>
                            Apple Watch Series 4
                            <br />
                            <span className={"promo-aw4-hero-accent"}>
                                Chính hãng — Giá chỉ từ 2.990.000đ
                            </span>
                        </h1>
                        <p className={"promo-aw4-hero-sub"}>
                            Chiếc Apple Watch <b>"đủ xài nhất"</b> cho người muốn trải nghiệm hệ sinh thái Apple với chi phí tối ưu.
                            Đã kiểm tra kỹ, pin tốt, dùng mượt cho nhu cầu hằng ngày.
                        </p>
                        <div className={"promo-aw4-hero-ctas"}>
                            <button className={"promo-aw4-cta-primary"} onClick={scrollToForm}>
                                Xem mẫu đang có – Nhận báo giá ngay
                            </button>
                            <button className={"promo-aw4-cta-secondary"} onClick={scrollToForm}>
                                Nhận ưu đãi 70% hôm nay
                            </button>
                        </div>
                        <div className={"promo-aw4-hero-trust"}>
                            <span>✓ Hơn 300 khách đã mua</span>
                            <span>✓ Freeship toàn quốc</span>
                            <span>✓ Kiểm tra trước khi thanh toán</span>
                        </div>
                    </div>
                    <div className={"promo-aw4-hero-media"}>
                        <div className={"promo-aw4-hero-media-single"} aria-label="Apple Watch Series 4">
                            <button
                                type="button"
                                className={"promo-aw4-hero-media-promo"}
                                onClick={scrollToForm}
                                aria-label="Ưu đãi 70% (nhấn để xem form)"
                            >
                                Ưu đãi 70%
                            </button>
                            <img
                                className={"promo-aw4-hero-media-single-img"}
                                src="https://scontent.fhan14-3.fna.fbcdn.net/v/t1.15752-9/663494664_1092770170579318_10819237057789602_n.png?_nc_cat=103&ccb=1-7&_nc_sid=9f807c&_nc_ohc=3_-Nkz9ivcYQ7kNvwGTP169&_nc_oc=AdrkI3yiZw0fx2SrDHTulcTIz0qR6DhJplHuJTcUMVGl2CCmHV3EU4B3p8Uy_HbuV5I&_nc_zt=23&_nc_ht=scontent.fhan14-3.fna&_nc_ss=7a3a8&oh=03_Q7cD5AFgdrnW1akhaARtcRceSCHxLZXDbF4a8NJqj5yRM4C_9Q&oe=69FD26E7"
                                alt="Apple Watch Series 4"
                                loading="eager"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── VIDEO TIKTOK (3 cột dọc) ── */}
            <section className={"promo-aw4-tiktok-video-section"} aria-label="Video trải nghiệm sản phẩm">
                <div className={"promo-aw4-tiktok-video-head"}>
                    <div className={"promo-aw4-tiktok-video-label"}>Xem nhanh</div>
                    <h2 className={"promo-aw4-tiktok-video-title"}>Trên tay & review Apple Watch chính hãng</h2>
                </div>
                <div className={"promo-aw4-tiktok-video-row"}>
                    {TIKTOK_EMBEDS.map(({ videoId, embedUrl }) => (
                        <div key={videoId} className={"promo-aw4-tiktok-video-cell"}>
                            <div className={"promo-aw4-tiktok-video-frame"}>
                                <iframe
                                    src={embedUrl}
                                    title={`YouTube video ${videoId}`}
                                    allow="encrypted-media; picture-in-picture; fullscreen"
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── PAIN POINTS ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Bạn đang gặp vấn đề này?</div>
                    <h2 className={"promo-aw4-h2"}>Lý do nhiều người chưa dám mua Apple Watch</h2>
                    <div className={"promo-aw4-pain-grid"}>
                        {PAIN_POINTS.map((p) => (
                            <div key={p.title} className={"promo-aw4-pain-card"}>
                                <div className={"promo-aw4-pain-icon"} aria-hidden>
                                    {p.icon}
                                </div>
                                <div className={"promo-aw4-pain-title"}>{p.title}</div>
                                <div className={"promo-aw4-pain-desc"}>{p.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── GIẢI PHÁP ── */}
            <section className={"promo-aw4-section-dark"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-split-solution"}>
                        <div className={"promo-aw4-solution-text"}>
                            <div className={"promo-aw4-section-label"}>Giải pháp</div>
                            <h2 className={"promo-aw4-h2-white"}>
                                Apple Watch Series 4 —<br />
                                Cân bằng hoàn hảo giữa giá tiền, tính năng và độ ổn định
                            </h2>
                            <ul className={"promo-aw4-solution-list"}>
                                <li>Đã được kiểm tra kỹ, <b>pin tốt</b>, sử dụng mượt cho nhu cầu hằng ngày</li>
                                <li><b>Tiết kiệm 5–7 triệu</b> so với mua Apple Watch mới nhất</li>
                                <li>Đầy đủ tính năng: sức khoẻ, thông báo, cuộc gọi, thanh toán</li>
                                <li>Hỗ trợ <b>trước – trong – sau bán</b>, không bán xong là mất hút</li>
                            </ul>
                        </div>
                        <div className={"promo-aw4-solution-media-wrap"}>
                            <div className={"promo-aw4-solution-media"}>
                                <div className={"promo-aw4-media-placeholder-dark"}>
                                    {/* <span>Ảnh Apple Watch Series 4<br />trên tay / lifestyle</span> */}
                                    <img
                                        src='https://firebasestorage.googleapis.com/v0/b/taoone-c4bb7.appspot.com/o/PROD%2FS456_nhom_hong%20(10).JPEG?alt=media&token=8b2b08ff-a232-4976-8ae0-17019a8eb6c5'
                                        alt="Apple Watch Series 4"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={"promo-aw4-solution-cta"}>
                        <button className={"promo-aw4-cta-primary"} onClick={scrollToForm}>
                            Nhận ưu đãi ngay →
                        </button>
                    </div>
                </div>
            </section>

            {/* ── LỢI ÍCH ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Tính năng nổi bật</div>
                    <h2 className={"promo-aw4-h2"}>Lợi ích chính của Apple Watch Series 4</h2>
                    <div className={"promo-aw4-benefit-grid"}>
                        {BENEFITS.map((b) => (
                            <div key={b.title} className={"promo-aw4-benefit-card"}>
                                <div className={"promo-aw4-benefit-icon"} aria-hidden>
                                    {b.icon}
                                </div>
                                <div className={"promo-aw4-benefit-title"}>{b.title}</div>
                                <div className={"promo-aw4-benefit-desc"}>{b.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── LIFESTYLE PHOTOS ── */}
            <section className={"promo-aw4-section-gray"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Hình ảnh thực tế</div>
                    <h2 className={"promo-aw4-h2"}>Chỉ còn lại số lượng rất hạn chế</h2>
                    <div className={"promo-aw4-photo-grid"}>
                        <div className={"promo-aw4-photo-placeholder"}>
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/taoone-c4bb7.appspot.com/o/PROD%2FIMG_5219.jpg?alt=media&token=620631f8-62f2-4287-9df2-305baa9d464b"
                                alt="Apple Watch Series 4 - Ảnh thực tế 1"
                                loading="lazy"
                            />
                        </div>
                        <div className={"promo-aw4-photo-placeholder"}>
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/taoone-c4bb7.appspot.com/o/PROD%2FIMG_5222.jpg?alt=media&token=0376c23f-72e7-4da2-9c6d-7e7ef4d5bf02"
                                alt="Apple Watch Series 4 - Ảnh thực tế 2"
                                loading="lazy"
                            />
                        </div>
                        <div className={"promo-aw4-photo-placeholder"}>
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/taoone-c4bb7.appspot.com/o/PROD%2FIMG_5227.jpg?alt=media&token=3df952ae-e6ab-4b4a-9714-9c581dd7f732"
                                alt="Apple Watch Series 4 - Ảnh thực tế 3"
                                loading="lazy"
                            />
                        </div>
                        <div className={"promo-aw4-photo-placeholder"}>
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/taoone-c4bb7.appspot.com/o/PROD%2FIMG_5225.jpg?alt=media&token=fd652bce-72b3-4dc7-83cd-9ec380c4b82f"
                                alt="Apple Watch Series 4 - Ảnh thực tế 4"
                                loading="lazy"
                            />
                        </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                        <button className={"promo-aw4-cta-primary"} onClick={scrollToForm}>
                            Nhận ưu đãi ngay →
                        </button>
                    </div>
                </div>
            </section>

            {/* ── SOCIAL PROOF ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-proof-row"}>
                        <div className={"promo-aw4-proof-stat"}>
                            <div className={"promo-aw4-proof-number"}>300+</div>
                            <div className={"promo-aw4-proof-label"}>khách hàng đã mua và phản hồi tốt</div>
                        </div>
                        <div className={"promo-aw4-proof-divider"} />
                        <div className={"promo-aw4-proof-points"}>
                            <p>Nhiều khách mua lần đầu Apple Watch chọn Series 4 vì <b>dễ dùng, ổn định</b></p>
                            <p>Có hỗ trợ trước – trong – sau bán, <b>không bán xong là mất hút</b></p>
                            <p>Hàng đẹp, <b>pin tốt</b>, không phải lo lắng về chất lượng</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── BẢNG GIÁ SO SÁNH ── */}
            <section className={"promo-aw4-section-dark"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>So sánh giá</div>
                    <h2 className={"promo-aw4-h2-white"}>Tại sao chọn Series 4 thay vì mua mới?</h2>
                    <div className={"promo-aw4-price-table"}>
                        <div className={"promo-aw4-price-col"}>
                            <div className={"promo-aw4-price-col-header"}>Apple Watch Mới</div>
                            <div className={"promo-aw4-price-amount"}>7 – 10 triệu</div>
                            <ul className={"promo-aw4-price-list"}>
                                <li>Tính năng nhiều hơn nhu cầu</li>
                                <li>Chi phí cao</li>
                                <li>Dư tính năng không dùng tới</li>
                            </ul>
                        </div>
                        <div className={"promo-aw4-price-col"}>
                            <div className={"promo-aw4-price-col-header"}>Series cao hơn (S5 – S9)</div>
                            <div className={"promo-aw4-price-amount"}>5 – 8 triệu</div>
                            <ul className={"promo-aw4-price-list"}>
                                <li>Tính năng vẫn dư thừa</li>
                                <li>Giá vẫn còn cao</li>
                                <li>Không cần thiết với nhu cầu cơ bản</li>
                            </ul>
                        </div>
                        <div className={`${"promo-aw4-price-col"} ${"promo-aw4-price-col-highlight"}`}>
                            <div className={"promo-aw4-price-col-badge"}>Lựa chọn tốt nhất</div>
                            <div className={"promo-aw4-price-col-header"}>Apple Watch Series 4 tại shop</div>
                            <div className={"promo-aw4-price-amount-accent"}>Chỉ từ 2.990.000đ</div>
                            <ul className={"promo-aw4-price-list"}>
                                <li>✓ Đủ tính năng cần thiết</li>
                                <li>✓ Tiết kiệm 5–7 triệu</li>
                                <li>✓ Đã kiểm tra kỹ, bảo hành rõ ràng</li>
                                <li>✓ Hỗ trợ đầy đủ sau mua</li>
                            </ul>
                            <button className={"promo-aw4-cta-primary"} onClick={scrollToForm} style={{ marginTop: "16px", width: "100%" }}>
                                Chốt ngay hôm nay
                            </button>
                        </div>
                    </div>
                    {/* Ưu đãi chốt đơn */}
                    <div className={"promo-aw4-deal-bar"}>
                        <div className={"promo-aw4-deal-title"}>Ưu đãi chốt đơn hôm nay</div>
                        <div className={"promo-aw4-deal-items"}>
                            <span className={"promo-aw4-deal-item"}>🎁 Giảm thêm cho khách chốt trong hôm nay</span>
                            <span className={"promo-aw4-deal-item"}>🚚 Freeship toàn quốc</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── QUÀ TẶNG ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-gift-wrap"}>
                        <div className={"promo-aw4-gift-left"}>
                            <div className={"promo-aw4-section-label"}>Giá trị cộng thêm</div>
                            <h2 className={"promo-aw4-h2"}>Mua kèm quà tặng hấp dẫn</h2>
                            <ul className={"promo-aw4-gift-list"}>
                                {QUA_TANG.map((t) => (
                                    <li key={t}>{t}</li>
                                ))}
                                <li>Hỗ trợ cài đặt, hướng dẫn sử dụng chi tiết cho người mới</li>
                            </ul>
                        </div>
                        <div className={"promo-aw4-gift-right"}>
                            <div className={"promo-aw4-gift-placeholder"}>
                                <img
                                    className={"promo-aw4-gift-image"}
                                    src="https://scontent.fhan2-3.fna.fbcdn.net/v/t1.15752-9/663411647_25991328973895829_1903081013089547257_n.png?_nc_cat=101&ccb=1-7&_nc_sid=9f807c&_nc_ohc=NxQeXUJgongQ7kNvwEZvxvo&_nc_oc=AdqjtEeTPauoo-BDUC_2Hqjgbs5oUK1l-9QzzDNjRev-8nPzK3PYzitvucM4oiDCdow&_nc_zt=23&_nc_ht=scontent.fhan2-3.fna&_nc_ss=7a3a8&oh=03_Q7cD5AH80R_ruEiUd_ppShrQtqcK30c5BDWv2iGI-iOkqKcbIA&oe=69FC4DBB"
                                    alt="Quà tặng kèm theo"
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── KHAN HIẾM ── */}
            <section className={"promo-aw4-scarcity"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-scarcity-inner"}>
                        <div className={"promo-aw4-scarcity-icon"}>⏳</div>
                        <h2 className={"promo-aw4-scarcity-h2"}>Series 4 hiện không còn sản xuất mới</h2>
                        <p className={"promo-aw4-scarcity-desc"}>
                            Hàng đẹp, pin tốt không có nhiều. Mỗi đợt chỉ về <b>số lượng rất hạn chế</b>.
                            <br />
                            {/* Hết là phải chờ đợt khác — <b>không giữ giá</b>. */}
                        </p>
                        <button className={"promo-aw4-cta-primary"} onClick={scrollToForm}>
                            Nhận ưu đãi ngay →
                        </button>
                    </div>
                </div>
            </section>

            {/* ── HƯỚNG DẪN GHÉP APPLE WATCH ── */}
            <section className={"promo-aw4-pair-guide-section"} aria-label="Hướng dẫn ghép Apple Watch với iPhone">
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-pair-guide-grid"}>
                        <div>
                            <div className={"promo-aw4-section-label"}>Sau khi nhận máy</div>
                            <h2 className={"promo-aw4-h2"}>Cách ghép Apple Watch Series 4 với iPhone</h2>
                            <p className={"promo-aw4-pair-guide-lead"}>
                                Series 4 ghép qua app <b>Watch</b> trên iPhone. Bạn chỉ cần iPhone đã đăng nhập iCloud, bật Bluetooth và Wi‑Fi;
                                đồng hồ đặt sát máy là có thể bắt đầu.
                            </p>
                            <ul className={"promo-aw4-pair-guide-list"}>
                                <li>Mở app <b>Watch</b> → <b>Bắt đầu ghép nối</b> → quét animation trên mặt đồng hồ.</li>
                                <li>Chọn <b>cổ tay</b> (trái/phải), đồng ý điều khoản, chờ đồng bộ vài phút.</li>
                                <li>Tạo <b>mã PIN</b> trên đồng hồ để bảo vệ khi tháo khỏi tay.</li>
                                <li>Bật <b>Thông báo</b>, <b>Sức khỏe</b>, <b>Phòng tập</b> theo nhu cầu — có thể chỉnh sau trong app.</li>
                                <li>Nếu đồng hồ đã từng ghép máy khác: cần <b>xóa/ghi đè</b> trong Cài đặt trên đồng hồ hoặc nhờ shop reset trước khi ghép máy mới.</li>
                            </ul>
                            <div className={"promo-aw4-pair-guide-note"}>
                                <b>Mua tại TáoOne:</b> được hỗ trợ ghép nối và cài đặt cơ bản — xem video bên cạnh hoặc inbox để được chỉ từng bước.
                            </div>
                        </div>
                        <div className={"promo-aw4-pair-guide-media"}>
                            <iframe
                                src={PAIR_GUIDE_YT_EMBED}
                                title="Ghép đôi Apple Watch"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                                loading="lazy"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CAM KẾT ── */}
            <section className={"promo-aw4-section-gray"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Cam kết của TáoOne</div>
                    <h2 className={"promo-aw4-h2"}>Mua an tâm — hỗ trợ tận tâm</h2>
                    <div className={"promo-aw4-promise-grid"}>
                        {PROMISE_ITEMS.map((p) => (
                            <div key={p.title} className={"promo-aw4-promise-card"}>
                                <div className={"promo-aw4-promise-icon"} aria-hidden>
                                    {p.icon}
                                </div>
                                <div className={"promo-aw4-promise-title"}>{p.title}</div>
                                <div className={"promo-aw4-promise-desc"}>{p.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── PHẢN HỒI KHÁCH HÀNG ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Khách đã nói gì?</div>
                    <h2 className={"promo-aw4-h2"}>Feedback từ người đã mua</h2>
                    <div className={"promo-aw4-feedback-grid"}>
                        {CUSTOMER_FEEDBACK.map((f) => (
                            <div key={f.author} className={"promo-aw4-feedback-card"}>
                                <div className={"promo-aw4-feedback-stars"} aria-hidden>{f.stars}</div>
                                <p className={"promo-aw4-feedback-quote"}>“{f.quote}”</p>
                                <div className={"promo-aw4-feedback-author"}>{f.author}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA MẠNH + FORM ── */}
            <section className={"promo-aw4-section-dark"} id="cta-form">
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-form-wrap"}>
                        <div className={"promo-aw4-form-left"}>
                            <div className={"promo-aw4-section-label"}>Hành động</div>
                            <h2 className={"promo-aw4-h2-white"}>
                                Inbox ngay để xem mẫu Apple Watch Series 4 đang có
                            </h2>
                            <p className={"promo-aw4-form-subtext"}>
                                Nhận giá tốt nhất và ưu đãi trong hôm nay. Số lượng có hạn — đừng để lỡ.
                            </p>
                            <div className={"promo-aw4-form-trust-list"}>
                                {CAM_KET.map((c) => (
                                    <div key={c} className={"promo-aw4-form-trust-item"}>✓ {c}</div>
                                ))}
                            </div>
                        </div>
                        <div className={"promo-aw4-form-right"}>
                            <LeadForm source="promo-aws4" />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CHÍNH SÁCH ── */}
            <section className={"promo-aw4-section"}>
                <div className={"promo-aw4-container"}>
                    <div className={"promo-aw4-section-label"}>Chính sách minh bạch</div>
                    <h2 className={"promo-aw4-h2"}>Không lo rủi ro khi mua</h2>
                    <div className={"promo-aw4-policy-grid"}>
                        <div className={"promo-aw4-policy-card"}>
                            <div className={"promo-aw4-policy-icon"} aria-hidden>
                                <SearchOutlined />
                            </div>
                            <div className={"promo-aw4-policy-title"}>Kiểm tra hàng trước khi thanh toán</div>
                            <div className={"promo-aw4-policy-desc"}>Mở hộp kiểm tra tình trạng sản phẩm trước khi trả tiền.</div>
                        </div>
                        <div className={"promo-aw4-policy-card"}>
                            <div className={"promo-aw4-policy-icon"} aria-hidden>
                                <SafetyOutlined />
                            </div>
                            <div className={"promo-aw4-policy-title"}>Bảo hành rõ ràng</div>
                            <div className={"promo-aw4-policy-desc"}>Bảo hành minh bạch, hỗ trợ đổi nếu lỗi phần cứng.</div>
                        </div>
                        <div className={"promo-aw4-policy-card"}>
                            <div className={"promo-aw4-policy-icon"} aria-hidden>
                                <GlobalOutlined />
                            </div>
                            <div className={"promo-aw4-policy-title"}>Giao hàng toàn quốc</div>
                            <div className={"promo-aw4-policy-desc"}>Ship COD toàn quốc — nhận hàng rồi mới thanh toán.</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── LIÊN HỆ ── */}
            <section className={"promo-aw4-contact"}>
                <div className={"promo-aw4-container"}>
                    <h2 className={"promo-aw4-h2-white"}>Liên hệ với TáoOne</h2>
                    <p className={"promo-aw4-contact-sub"}>Sẵn sàng tư vấn — phản hồi nhanh trong giờ làm việc</p>
                    <div className={"promo-aw4-contact-links"}>
                        <a
                            href={SOCIAL_LINKS.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={"promo-aw4-contact-btn"}
                        >
                            Facebook / Inbox
                        </a>
                        <a
                            href={`https://zalo.me/${SOCIAL_LINKS.mobile.replace("+84", "0")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={"promo-aw4-contact-btn"}
                        >
                            Zalo
                        </a>
                        <a
                            href={`tel:${SOCIAL_LINKS.mobile}`}
                            className={"promo-aw4-contact-btn-outline"}
                        >
                            Hotline: {SOCIAL_LINKS.mobile}
                        </a>
                    </div>
                </div>
            </section>

        </div>
    );
}

export default PromoAppleWatch4;
