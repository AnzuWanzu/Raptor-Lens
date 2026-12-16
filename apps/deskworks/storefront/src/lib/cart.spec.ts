import { describe, expect, it } from 'vitest';
import type { Product } from './api';
import { MAX_QUANTITY, cartCount, cartReducer, peso, toOrderRequest, type CartLine } from './cart';

const products: Product[] = [
  { id: 'p_mug', name: 'Stoneware mug', description: '', category: 'desk', price: 450 },
  { id: 'p_lamp', name: 'Desk lamp', description: '', category: 'desk', price: 1900 },
];

describe('cartReducer', () => {
  it('adds a product, and adding it again raises the quantity', () => {
    let cart: CartLine[] = [];
    cart = cartReducer(cart, { type: 'add', productId: 'p_mug' });
    cart = cartReducer(cart, { type: 'add', productId: 'p_mug' });
    cart = cartReducer(cart, { type: 'add', productId: 'p_lamp' });

    expect(cart).toEqual([
      { productId: 'p_mug', quantity: 2 },
      { productId: 'p_lamp', quantity: 1 },
    ]);
    expect(cartCount(cart)).toBe(3);
  });

  it('caps a line at the maximum quantity', () => {
    const cart = cartReducer([{ productId: 'p_mug', quantity: MAX_QUANTITY }], { type: 'add', productId: 'p_mug' });
    expect(cart[0].quantity).toBe(MAX_QUANTITY);
  });

  it('removes a line when its quantity is set to zero', () => {
    const cart = cartReducer([{ productId: 'p_mug', quantity: 2 }], { type: 'set', productId: 'p_mug', quantity: 0 });
    expect(cart).toEqual([]);
  });

  it('empties the cart', () => {
    expect(cartReducer([{ productId: 'p_mug', quantity: 2 }], { type: 'clear' })).toEqual([]);
  });
});

describe('toOrderRequest', () => {
  it('prices the cart from the catalog', () => {
    const request = toOrderRequest(
      'u_1',
      [
        { productId: 'p_mug', quantity: 2 },
        { productId: 'p_lamp', quantity: 1 },
        { productId: 'p_gone', quantity: 1 },
      ],
      products,
    );

    expect(request).toEqual({
      userId: 'u_1',
      items: [
        { productId: 'p_mug', name: 'Stoneware mug', quantity: 2, unitPrice: 450 },
        { productId: 'p_lamp', name: 'Desk lamp', quantity: 1, unitPrice: 1900 },
      ],
      amount: 2800,
    });
  });
});

describe('peso', () => {
  it('formats whole pesos with separators', () => {
    expect(peso(12500)).toBe('₱12,500');
  });
});
