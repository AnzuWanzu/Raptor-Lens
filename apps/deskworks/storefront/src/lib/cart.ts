import type { OrderItem, OrderRequest, Product } from './api';

/** The cart is a list of product ids and quantities. Prices come from the catalog. */
export interface CartLine {
  productId: string;
  quantity: number;
}

export type CartAction =
  | { type: 'add'; productId: string }
  | { type: 'set'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

export const MAX_QUANTITY = 10;

export function cartReducer(cart: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const existing = cart.find((line) => line.productId === action.productId);
      if (!existing) return [...cart, { productId: action.productId, quantity: 1 }];
      return cart.map((line) =>
        line.productId === action.productId
          ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + 1) }
          : line,
      );
    }
    case 'set': {
      const quantity = Math.min(MAX_QUANTITY, Math.floor(action.quantity));
      if (!(quantity > 0)) return cart.filter((line) => line.productId !== action.productId);
      return cart.map((line) => (line.productId === action.productId ? { ...line, quantity } : line));
    }
    case 'remove':
      return cart.filter((line) => line.productId !== action.productId);
    case 'clear':
      return [];
  }
}

/** Cart lines joined with their products. Lines for unknown products are dropped. */
export function cartItems(cart: CartLine[], products: Product[]): OrderItem[] {
  return cart.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product
      ? [{ productId: product.id, name: product.name, quantity: line.quantity, unitPrice: product.price }]
      : [];
  });
}

export function cartTotal(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function cartCount(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

export function toOrderRequest(userId: string, cart: CartLine[], products: Product[]): OrderRequest {
  const items = cartItems(cart, products);
  return { userId, items, amount: cartTotal(items) };
}

export function peso(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}
