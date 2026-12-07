import 'primeflex/primeflex.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.scss';
import { Advise, PromoAppleWatch4 } from './features/marketing';
import { Banner, Category, WatchDetail, Watch, AllCategory, Home, ProductDetail, UserSearch } from './features/catalog';
import { Dashboard, Import, ImportHistory, SaleRecordList } from './features/reporting';
import Order from './components/admin/order/Order';
import { ProductCommentAdmin } from './features/reviews';
import VoucherDetail from './components/admin/voucher-detail/VoucherDetail';
import Voucher from './components/admin/voucher/Voucher';
import { AccountLayout, AccountOverview, AddressBook, ChangePassword, LoginForm } from './features/account';
import PurchaseHistory from './components/account/PurchaseHistory';
import Cart from './components/cart/Cart';
import { NewsAdmin, NewsAdminDetail, NewsList, UserNewsDetail } from './features/news';
import Payment from './components/payment/payment';
import ProtectedRoute from './core/auth/ProtectedRoute';
import RequireAuth from './core/auth/RequireAuth';
import Spinner from './core/spinner/Spinner';
import { ACCOUNT_ROUTE, AllRouteType, ROLE } from './core/routing/routes';
import { CartProvider } from './custom-hook/CartContext';
import { SpinnerProvider } from './core/spinner/SpinnerContext';
import { VoucherProvider } from './custom-hook/VoucherContext';
import AdminLayout from './layouts/Admin/AdminLayout';
import UserLayout from './layouts/User/UserLayout';

function App() {
  return (
    <SpinnerProvider>
      <CartProvider>
        <VoucherProvider>
          <Spinner />
          <Router>
            <Routes>
              <Route path={ROLE.admin} element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Dashboard />}></Route>
                  <Route path='dashboard' element={<Dashboard />}></Route>
                  <Route path='banner' element={<Banner />}></Route>
                  <Route path='category' element={<Category />}></Route>
                  {/* banner detail + category + category_detail */}
                  <Route path=':categoryName' element={<Watch />}></Route>
                  <Route path=':categoryName/them-moi' element={<WatchDetail />}></Route>
                  <Route path=':categoryName/:productId' element={<WatchDetail />}></Route>
                  <Route path='order' element={<Order />}></Route>
                  <Route path='sale-record' element={<SaleRecordList />}></Route>
                  <Route path='news' element={<NewsAdmin />}></Route>
                  <Route path='news/them-moi' element={<NewsAdminDetail />}></Route>
                  <Route path='news/:newsId' element={<NewsAdminDetail />}></Route>
                  <Route path='advise' element={<Advise />} />
                  <Route path='import' element={<Import />} />
                  <Route path='import-history' element={<ImportHistory />} />
                  <Route path='voucher' element={<Voucher />} />
                  <Route path='voucher/them-moi' element={<VoucherDetail />} />
                  <Route path='voucher/:voucherId' element={<VoucherDetail />} />
                  <Route path={AllRouteType.comment} element={<ProductCommentAdmin />} />
                </Route>
              </Route>
              <Route path='login' element={<LoginForm />}>
              </Route>
              <Route path="/" element={<UserLayout />}>
                <Route index element={<Home />} />
                <Route path='event' element={<PromoAppleWatch4 />} />
                {/* <Route path='event2' element={<PromoAppleWatch4 />} /> */}
                <Route path='cart' element={<Cart />} />
                <Route path='thanh-toan/:itemId' element={<Payment/>} />
                <Route path='thanh-toan-gio-hang' element={<Payment/>} />
                <Route path=':categoryName' element={<AllCategory />} />
                <Route path=':categoryName/:itemId' element={<ProductDetail />} />
                <Route path='news' element={<NewsList />} />
                <Route path='news/:newsSlug' element={<UserNewsDetail />} />
                <Route path='search' element={<UserSearch />} />
                <Route path={ACCOUNT_ROUTE.root.slice(1)} element={<RequireAuth />}>
                  <Route element={<AccountLayout />}>
                    <Route index element={<AccountOverview />} />
                    <Route path={ACCOUNT_ROUTE.changePassword} element={<ChangePassword />} />
                    <Route path={ACCOUNT_ROUTE.purchaseHistory} element={<PurchaseHistory />} />
                    <Route path={ACCOUNT_ROUTE.addressBook} element={<AddressBook />} />
                  </Route>
                </Route>
              </Route>
            </Routes>
          </Router>
        </VoucherProvider>
      </CartProvider>
    </SpinnerProvider>
  );
}

export default App;
