import 'primeflex/primeflex.css';
import './App.scss';
// AppRouter đứng trước các provider để giữ thứ tự nạp CSS của các màn hình.
import AppRouter from './router/AppRouter';
import { CartProvider, VoucherProvider } from '../features/sales';
import Spinner from '../core/spinner/Spinner';
import { SpinnerProvider } from '../core/spinner/SpinnerContext';

function App() {
  return (
    <SpinnerProvider>
      <CartProvider>
        <VoucherProvider>
          <Spinner />
          <AppRouter />
        </VoucherProvider>
      </CartProvider>
    </SpinnerProvider>
  );
}

export default App;
