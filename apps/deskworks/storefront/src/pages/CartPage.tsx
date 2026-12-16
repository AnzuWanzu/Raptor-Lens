import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductArt } from '../components/ProductArt';
import { shopApi } from '../lib/api';
import { MAX_QUANTITY, cartItems, cartTotal, peso, toOrderRequest } from '../lib/cart';
import { describeOutcome } from '../lib/outcome';
import { useShop } from '../lib/shop-context';

export function CartPage() {
  const { cart, products, dispatch, customer, customerId } = useShop();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const items = cartItems(cart, products);
  const total = cartTotal(items);

  const checkout = async () => {
    setPlacing(true);
    const request = toOrderRequest(customerId, cart, products);
    const result = await shopApi.placeOrder(request);
    const outcome = describeOutcome(result);
    if (outcome.clearCart) dispatch({ type: 'clear' });
    setPlacing(false);
    navigate('/checkout/result', { state: { result, request } });
  };

  if (items.length === 0) {
    return (
      <main className="page narrow">
        <h1>Your cart</h1>
        <div className="empty">
          <p>Your cart is empty.</p>
          <Link className="btn primary" to="/">
            Browse the shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page narrow">
      <h1>Your cart</h1>
      <ul className="lines">
        {items.map((item) => {
          const product = products.find((p) => p.id === item.productId);
          return (
            <li key={item.productId} className="line">
              {product && <ProductArt productId={product.id} category={product.category} label={product.name} />}
              <div className="line-info">
                <b>{item.name}</b>
                <span className="muted">{peso(item.unitPrice)} each</span>
              </div>
              <div className="stepper" role="group" aria-label={`Quantity of ${item.name}`}>
                <button type="button" aria-label="One fewer" onClick={() => dispatch({ type: 'set', productId: item.productId, quantity: item.quantity - 1 })}>
                  −
                </button>
                <span aria-live="polite">{item.quantity}</span>
                <button type="button" aria-label="One more" disabled={item.quantity >= MAX_QUANTITY} onClick={() => dispatch({ type: 'set', productId: item.productId, quantity: item.quantity + 1 })}>
                  +
                </button>
              </div>
              <span className="line-total">{peso(item.unitPrice * item.quantity)}</span>
              <button type="button" className="link-button" onClick={() => dispatch({ type: 'remove', productId: item.productId })}>
                Remove
              </button>
            </li>
          );
        })}
      </ul>
      <section className="summary">
        <div className="summary-row">
          <span>Delivery</span>
          <span>Free</span>
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span>{peso(total)}</span>
        </div>
        <p className="muted small">
          Paying as <b>{customer?.name ?? customerId}</b>. Change the account at the top of the page.
        </p>
        <button type="button" className="btn primary big" disabled={placing} onClick={checkout}>
          {placing ? 'Placing your order…' : `Pay ${peso(total)}`}
        </button>
      </section>
    </main>
  );
}
