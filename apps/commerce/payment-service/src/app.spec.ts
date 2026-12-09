import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, type PaymentConfig } from './app';

let server: Server | undefined;

async function start(config: Partial<PaymentConfig> = {}): Promise<string> {
  server = createApp(config).listen(0);
  await new Promise((resolve) => server?.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

function pay(baseUrl: string, body: unknown) {
  return fetch(`${baseUrl}/payments`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  server?.close();
});

describe('POST /payments', () => {
  it('approves a valid payment', async () => {
    const baseUrl = await start();

    const response = await pay(baseUrl, { orderId: 'ord_1', amount: 1200 });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      paymentId: expect.stringMatching(/^pay_/),
      orderId: 'ord_1',
      status: 'approved',
    });
  });

  it.each([
    ['orderId', { amount: 1200 }],
    ['amount', { orderId: 'ord_1' }],
  ])('rejects a payment missing %s with 400', async (_field, body) => {
    const baseUrl = await start();

    const response = await pay(baseUrl, body);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: 'orderId and amount are required',
    });
  });

  it('declines an amount above the decline limit with 402', async () => {
    const baseUrl = await start({ declineAbove: 1000 });

    const response = await pay(baseUrl, { orderId: 'ord_1', amount: 1001 });

    expect(response.status).toBe(402);
    expect(await response.json()).toEqual({
      orderId: 'ord_1',
      status: 'declined',
    });
  });

  it('fails with 500 when the roll lands inside the failure rate', async () => {
    const baseUrl = await start({ failureRate: 0.3, random: () => 0.29 });

    const response = await pay(baseUrl, { orderId: 'ord_1', amount: 500 });

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'payment processor error' });
  });

  it('waits the configured delay before answering', async () => {
    const baseUrl = await start({ delayMs: 200 });

    const startedAt = performance.now();
    const response = await pay(baseUrl, { orderId: 'ord_1', amount: 500 });
    const elapsedMs = performance.now() - startedAt;

    expect(response.status).toBe(201);
    expect(elapsedMs).toBeGreaterThanOrEqual(190);
  });
});
