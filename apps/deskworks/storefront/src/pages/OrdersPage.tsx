import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { shopApi, type Order } from '../lib/api';
import { peso } from '../lib/cart';
import { STATUS_TEXT } from '../lib/outcome';
import { useShop } from '../lib/shop-context';

export function OrdersPage() {
  const { customerId, customer } = useShop();
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    setOrders(undefined);
    setError(undefined);
    shopApi
      .orders(customerId)
      .then(setOrders)
      .catch((e: Error) => setError(e.message));
  }, [customerId]);

  return (
    <main className="page narrow">
      <h1>My orders</h1>
      <p className="muted">
        Orders placed as {customer?.name ?? customerId}. order-service keeps them in memory, so they're gone when it restarts.
      </p>
      {error && <div className="notice error">Couldn't load your orders: {error}</div>}
      {!orders && !error && <p className="muted">Loading…</p>}
      {orders && orders.length === 0 && (
        <div className="empty">
          <p>No orders yet.</p>
          <Link className="btn primary" to="/">
            Browse the shop
          </Link>
        </div>
      )}
      {orders && orders.length > 0 && (
        <ul className="orders">
          {orders.map((order) => (
            <li key={order.orderId} className="order">
              <div className="order-head">
                <span className={`status ${order.status}`}>{STATUS_TEXT[order.status] ?? order.status}</span>
                <span className="muted small">{order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}</span>
              </div>
              <p className="order-items">
                {Array.isArray(order.items) ? order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ') : String(order.items)}
              </p>
              <div className="order-foot">
                <span className="mono muted small">{order.orderId}</span>
                <b>{peso(Number(order.amount))}</b>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
