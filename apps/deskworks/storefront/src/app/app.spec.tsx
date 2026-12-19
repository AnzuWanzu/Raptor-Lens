import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './app';

const products = [
  { id: 'p_mug', name: 'Stoneware mug', description: 'Holds coffee.', category: 'desk', price: 450 },
  { id: 'p_monitor', name: '27" 4K monitor', description: 'Sharp.', category: 'display', price: 12500 },
];
const customers = [{ id: 'u_1', name: 'Ada Lovelace' }];
let orderAnswer: { status: number; body: unknown };
let posted: unknown;

beforeEach(() => {
  localStorage.clear();
  posted = undefined;
  orderAnswer = { status: 201, body: { orderId: 'ord_1', status: 'confirmed' } };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const json = (status: number, body: unknown) =>
        new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
      if (url === '/api/products') return json(200, products);
      if (url === '/api/users') return json(200, customers);
      if (url === '/api/orders' && init?.method === 'POST') {
        posted = JSON.parse(String(init.body));
        return json(orderAnswer.status, orderAnswer.body);
      }
      if (url.startsWith('/api/orders?')) return json(200, []);
      return json(404, { error: 'not found' });
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderShop() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

async function buyMug() {
  renderShop();
  const mug = (await screen.findByRole('heading', { name: 'Stoneware mug' })).closest('li') as HTMLElement;
  fireEvent.click(within(mug).getByRole('button', { name: 'Add to cart' }));
  fireEvent.click(within(mug).getByRole('button', { name: /Add another/ }));
  fireEvent.click(screen.getByRole('link', { name: 'Cart, 2 items' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Pay ₱900' }));
}

describe('storefront', () => {
  it('sends the priced cart to order-service and confirms the order', async () => {
    await buyMug();

    expect(await screen.findByRole('heading', { name: 'Order confirmed' })).toBeTruthy();
    expect(posted).toEqual({
      userId: 'u_1',
      items: [{ productId: 'p_mug', name: 'Stoneware mug', quantity: 2, unitPrice: 450 }],
      amount: 900,
    });
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeTruthy();
  });

  it('keeps the cart and offers a retry when payment fails', async () => {
    orderAnswer = { status: 502, body: { orderId: 'ord_2', status: 'payment_failed' } };

    await buyMug();

    expect(await screen.findByRole('heading', { name: 'Payment failed' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to cart' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeTruthy();
  });

  it('warns not to pay twice when the payment outcome is unknown', async () => {
    orderAnswer = { status: 504, body: { orderId: 'ord_3', status: 'payment_unknown' } };

    await buyMug();

    expect(await screen.findByRole('heading', { name: /not sure your payment went through/ })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Back to cart' })).toBeNull();
  });
});
