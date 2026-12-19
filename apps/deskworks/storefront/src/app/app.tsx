import { Link, Route, Routes } from 'react-router-dom';
import { Header } from '../components/Header';
import { ShopProvider } from '../lib/shop-context';
import { CartPage } from '../pages/CartPage';
import { CheckoutResultPage } from '../pages/CheckoutResultPage';
import { OrdersPage } from '../pages/OrdersPage';
import { ShopPage } from '../pages/ShopPage';

export function App() {
  return (
    <ShopProvider>
      <Header />
      <Routes>
        <Route path="/" element={<ShopPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout/result" element={<CheckoutResultPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route
          path="*"
          element={
            <main className="page narrow">
              <h1>Page not found</h1>
              <Link to="/">Back to the shop</Link>
            </main>
          }
        />
      </Routes>
      <footer className="footer">Deskworks is a sample shop for Raptor Lens. No real money moves.</footer>
    </ShopProvider>
  );
}

export default App;
