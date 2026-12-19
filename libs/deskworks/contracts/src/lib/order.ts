export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  /** Whole pesos, the price when the order was placed. */
  unitPrice: number;
}

/** Body of POST /orders. */
export interface PlaceOrderRequest {
  userId: string;
  items: OrderItem[];
  /** Whole pesos. The client sends the total it showed the shopper. */
  amount: number;
}

export type OrderStatus =
  | 'confirmed'
  | 'payment_declined'
  | 'payment_failed'
  | 'payment_unknown';

/** An order as order-service stores it and returns it from GET /orders. */
export interface Order extends PlaceOrderRequest {
  orderId: string;
  status: OrderStatus;
  /** ISO 8601 time the order was recorded. */
  createdAt: string;
}

/** Body of every POST /orders answer except 404. The HTTP status says what happened. */
export type PlaceOrderResponse = Omit<Order, 'createdAt'>;
