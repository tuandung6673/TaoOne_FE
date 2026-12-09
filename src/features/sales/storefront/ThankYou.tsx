import "./ThankYou.scss";
import { PaymentForm } from "../types";
import { CheckCircleOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

interface Props {
    paymentForm: PaymentForm;
}

function ThankYou({ paymentForm }: Props) {
    const navigate = useNavigate();
    const handleBackHome = () => {
        navigate('/');
    }
    const adjustThankWrapperHeight = () => {
        const navbar = document.querySelector(".user-header") as HTMLElement;
        const footer = document.querySelector(".main_footer") as HTMLElement;
        const thankWrapper = document.querySelector(".thank-wrapper") as HTMLElement;
    
        if (navbar && footer && thankWrapper) {
            const navbarHeight = navbar.offsetHeight || 0;
            const footerHeight = footer.offsetHeight || 0;
            const newHeight = `calc(100vh - ${navbarHeight}px - ${footerHeight}px - 55px)`;
    
            thankWrapper.style.minHeight = newHeight;
        }
    };

    useEffect(() => {
        adjustThankWrapperHeight();
        window.addEventListener("resize", adjustThankWrapperHeight);
    
        return () => {
            window.removeEventListener("resize", adjustThankWrapperHeight);
        };
    }, []);

    return (
        <div className="thank-wrapper">
            <div className="main-thank">
                <div>
                    <span>
                        <CheckCircleOutlined />
                    </span>
                </div>
                <div>
                    Xin cảm ơn quý khách <br />
                    <span className="customer-info">
                        {paymentForm.name} - {paymentForm.phone}
                    </span>
                </div>
                <div>Đơn hàng đã được đặt thành công!</div>
                <div>
                    Chúng tôi sẽ sớm liên hệ với bạn để xác nhận đơn hàng này
                    {/* TáoOne sẽ sớm liên hệ với Anh/Chị để xác nhận đơn hàng này */}
                </div>
                <div className="button-wrapper">
                    <Button type="primary" block className="shop-btn" onClick={handleBackHome}>
                        Quay về Trang chủ
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ThankYou;
