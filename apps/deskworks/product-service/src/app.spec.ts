import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from './app';

let server: Server | undefined;

async function start(): Promise<string> {
  server = createApp().listen(0);
  await new Promise((resolve) => server?.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

afterEach(() => {
  server?.close();
});

describe('GET /products', () => {
  it('lists the catalog with a whole-peso price for each product', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/products`);
    const products = await response.json();

    expect(response.status).toBe(200);
    expect(products.length).toBeGreaterThanOrEqual(6);
    for (const product of products) {
      expect(product).toEqual({
        id: expect.stringMatching(/^p_/),
        name: expect.any(String),
        description: expect.any(String),
        category: expect.any(String),
        price: expect.any(Number),
      });
      expect(Number.isInteger(product.price)).toBe(true);
    }
  });

  it('includes a product above the default decline limit, so a decline is easy to trigger', async () => {
    const baseUrl = await start();

    const products: { price: number }[] = await (await fetch(`${baseUrl}/products`)).json();

    expect(products.some((product) => product.price > 10_000)).toBe(true);
  });

  it('filters by category', async () => {
    const baseUrl = await start();

    const products: { category: string }[] = await (
      await fetch(`${baseUrl}/products?category=audio`)
    ).json();

    expect(products.length).toBeGreaterThan(0);
    expect(products.every((product) => product.category === 'audio')).toBe(true);
  });
});

describe('GET /products/:id', () => {
  it('returns one product', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/products/p_mug`);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: 'p_mug', name: 'Stoneware mug' });
  });

  it('answers 404 with a JSON error for a product that does not exist', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/products/p_missing`);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'product not found' });
  });
});
