/** Shapes the shop services send. The dev server forwards /api/<service>/... to them. */

export type Category = 'input' | 'audio' | 'display' | 'desk';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  /** Whole pesos. */
  price: number;
}

export interface Customer {
  id: string;
  name: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus = 'confirmed' | 'payment_declined' | 'payment_failed' | 'payment_unknown';

export interface Order {
  orderId: string;
  userId: string;
  items: OrderItem[];
  amount: number;
  status: OrderStatus;
  createdAt?: string;
}

export interface OrderRequest {
  userId: string;
  items: OrderItem[];
  amount: number;
}

/** What came back from POST /orders: the HTTP status matters as much as the body. */
export interface CheckoutResult {
  httpStatus: number | null;
  body: Partial<Order> & { error?: string };
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `${path} answered ${response.status}`);
  }
  return response.json();
}

export const shopApi = {
  products: () => getJson<Product[]>('/api/products'),
  customers: () => getJson<Customer[]>('/api/users'),
  orders: (userId: string) => getJson<Order[]>(`/api/orders?userId=${encodeURIComponent(userId)}`),
  order: (orderId: string) => getJson<Order>(`/api/orders/${encodeURIComponent(orderId)}`),

  async placeOrder(order: OrderRequest): Promise<CheckoutResult> {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(order),
      });
      const body = await response.json().catch(() => ({}));
      return { httpStatus: response.status, body };
    } catch {
      // The request never got an answer: order-service itself is down.
      return { httpStatus: null, body: {} };
    }
  },
};
