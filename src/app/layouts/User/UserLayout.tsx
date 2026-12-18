import { Outlet } from "react-router-dom";
import UserHeader from "./UserHeader";
import Footer from "./Footer";
import SocialBubbles from "./SocialBubbles";
import StorefrontThemeProvider from "./StorefrontThemeProvider";
import { ThemeProvider } from "../../../core/theme/ThemeContext";
import "./UserLayout.scss";
// import Footer from "./Footer";

function UserLayout() {
    return (
        <ThemeProvider>
            <StorefrontThemeProvider>
                <div>
                    <UserHeader></UserHeader>
                    <div className="user-layout-outlet-container">
                        <Outlet />
                    </div>
                    <Footer></Footer>
                    <SocialBubbles></SocialBubbles>
                </div>
            </StorefrontThemeProvider>
        </ThemeProvider>
    );
}

export default UserLayout;
