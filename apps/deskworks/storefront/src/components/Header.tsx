import { Link, NavLink } from 'react-router-dom';
import { cartCount } from '../lib/cart';
import { useShop } from '../lib/shop-context';

export function Header() {
  const { cart, customers, customerId, setCustomerId } = useShop();
  const count = cartCount(cart);
  return (
    <header className="header">
      <Link to="/" className="logo">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 14h24M7 14v12M25 14v12M10 14V8h12v6" />
        </svg>
        Deskworks
      </Link>
      <nav aria-label="Main" className="nav">
        <NavLink to="/" end>
          Shop
        </NavLink>
        <NavLink to="/orders">My orders</NavLink>
      </nav>
      <div className="header-right">
        <label className="account">
          <span>Signed in as</span>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <Link to="/cart" className="cart-button" aria-label={`Cart, ${count} items`}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
            <circle cx="10" cy="20" r="1.3" />
            <circle cx="17" cy="20" r="1.3" />
          </svg>
          Cart
          {count > 0 && <span className="count">{count}</span>}
        </Link>
      </div>
    </header>
  );
}
