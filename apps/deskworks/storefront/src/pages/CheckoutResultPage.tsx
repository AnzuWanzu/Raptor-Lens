import { Link, Navigate, useLocation } from 'react-router-dom';
import type { CheckoutResult, OrderRequest } from '../lib/api';
import { peso } from '../lib/cart';
import { describeOutcome } from '../lib/outcome';

const ICONS = {
  confirmed: <path d="M6 12.5l4 4 8-9" />,
  declined: <path d="M7 7l10 10M17 7L7 17" />,
  failed: <path d="M12 7v6M12 16.5h.01" />,
  'no-account': <path d="M12 7v6M12 16.5h.01" />,
  offline: <path d="M12 7v6M12 16.5h.01" />,
  unknown: <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 16.5h.01" />,
};

export function CheckoutResultPage() {
  const location = useLocation();
  const state = location.state as { result: CheckoutResult; request: OrderRequest } | null;
  if (!state) return <Navigate to="/" replace />;

  const { result, request } = state;
  const outcome = describeOutcome(result);
  const orderId = result.body.orderId;

  return (
    <main className="page narrow">
      <section className={`result ${outcome.kind}`} role="status">
        <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          {ICONS[outcome.kind]}
        </svg>
        <h1>{outcome.title}</h1>
        <p>{outcome.message}</p>
        {orderId && (
          <p className="muted small">
            Order <span className="mono">{orderId}</span>
          </p>
        )}
      </section>

      <section className="summary">
        <h2>What you ordered</h2>
        {request.items.map((item) => (
          <div key={item.productId} className="summary-row">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{peso(item.quantity * item.unitPrice)}</span>
          </div>
        ))}
        <div className="summary-row total">
          <span>Total</span>
          <span>{peso(request.amount)}</span>
        </div>
      </section>

      <div className="actions">
        {outcome.canRetry && (
          <Link className="btn primary" to="/cart">
            Back to cart
          </Link>
        )}
        <Link className="btn" to="/orders">
          See my orders
        </Link>
        <Link className="btn" to="/">
          Keep shopping
        </Link>
      </div>
    </main>
  );
}
