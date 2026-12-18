import 'primeflex/primeflex.css';
import { App as AntApp, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import updateLocale from 'dayjs/plugin/updateLocale';
import 'dayjs/locale/vi';
import './App.scss';
import { baseTheme } from './theme';
// AppRouter đứng trước các provider để giữ thứ tự nạp CSS của các màn hình.
import AppRouter from './router/AppRouter';
import { CartProvider, VoucherProvider } from '../features/sales';
import Spinner from '../core/spinner/Spinner';
import { SpinnerProvider } from '../core/spinner/SpinnerContext';

// Giữ như lịch cũ: tuần bắt đầu từ Chủ nhật (mặc định tiếng Việt của dayjs là Thứ hai).
dayjs.extend(updateLocale);
dayjs.updateLocale('vi', { weekStart: 0 });

function App() {
  return (
    <ConfigProvider locale={viVN} theme={baseTheme}>
      {/* AntApp cấp ngữ cảnh cho useToast/useConfirm; component={false} để không thêm thẻ bọc. */}
      <AntApp component={false}>
        <SpinnerProvider>
          <CartProvider>
            <VoucherProvider>
              <Spinner />
              <AppRouter />
            </VoucherProvider>
          </CartProvider>
        </SpinnerProvider>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
