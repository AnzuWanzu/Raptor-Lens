/** Talks to the shop services. The dev server forwards /api/<service>/... to them. */

import type {
  ApiError,
  Order,
  PlaceOrderRequest,
  PlaceOrderResponse,
  Product,
  ProductCategory,
  User,
} from '@deskworks/contracts';
import { HttpError } from './retry';

export type { Order, OrderItem, OrderStatus, Product } from '@deskworks/contracts';

/** The storefront's names for the shared shapes. */
export type Category = ProductCategory;
export type Customer = User;
export type OrderRequest = PlaceOrderRequest;

/** What came back from POST /orders: the HTTP status matters as much as the body. */
export interface CheckoutResult {
  httpStatus: number | null;
  body: Partial<PlaceOrderResponse> & Partial<ApiError>;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new HttpError(path, response.status, body.error ?? `${path} answered ${response.status}`);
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
