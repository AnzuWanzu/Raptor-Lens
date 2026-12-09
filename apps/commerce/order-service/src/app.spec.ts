import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import express, { type RequestHandler } from 'express';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from './app';

const servers: Server[] = [];

async function listen(app: express.Express): Promise<string> {
  const server = app.listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

/** A stand-in user-service that knows only u_1. */
function fakeUserService(): Promise<string> {
  const app = express();
  app.get('/users/:id', (req, res) => {
    if (req.params.id === 'u_1') {
      res.json({ id: 'u_1', name: 'Ada Lovelace' });
      return;
    }
    res.status(404).json({ error: 'user not found' });
  });
  return listen(app);
}

/** A stand-in payment-service that answers with the given handler. */
function fakePaymentService(handler: RequestHandler): Promise<string> {
  const app = express();
  app.use(express.json());
  app.post('/payments', handler);
  return listen(app);
}

const approve: RequestHandler = (req, res) => {
  res
    .status(201)
    .json({
      paymentId: 'pay_1',
      orderId: req.body.orderId,
      status: 'approved',
    });
};

async function startOrderService(
  config: Parameters<typeof createApp>[0],
): Promise<string> {
  return listen(createApp(config));
}

function placeOrder(baseUrl: string, body: unknown) {
  return fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const validOrder = { userId: 'u_1', items: ['keyboard'], amount: 1200 };

afterEach(() => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections();
    server.close();
  }
});

describe('POST /orders', () => {
  it('confirms the order when the customer exists and payment is approved', async () => {
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: await fakePaymentService(approve),
    });

    const response = await placeOrder(baseUrl, validOrder);

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      orderId: expect.stringMatching(/^ord_/),
      ...validOrder,
      status: 'confirmed',
    });
  });

  it('answers 404 without charging when the customer does not exist', async () => {
    let paymentCalls = 0;
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: await fakePaymentService((req, res) => {
        paymentCalls += 1;
        approve(req, res, () => undefined);
      }),
    });

    const response = await placeOrder(baseUrl, {
      ...validOrder,
      userId: 'u_missing',
    });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'user not found' });
    expect(paymentCalls).toBe(0);
  });

  it('marks the order payment_declined and answers 402 when the card is declined', async () => {
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: await fakePaymentService((req, res) => {
        res.status(402).json({ orderId: req.body.orderId, status: 'declined' });
      }),
    });

    const response = await placeOrder(baseUrl, validOrder);

    expect(response.status).toBe(402);
    expect(await response.json()).toMatchObject({
      ...validOrder,
      status: 'payment_declined',
    });
  });

  it('marks the order payment_failed and answers 502 when payment-service errors', async () => {
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: await fakePaymentService((_req, res) => {
        res.status(500).json({ error: 'payment processor error' });
      }),
    });

    const response = await placeOrder(baseUrl, validOrder);

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({
      ...validOrder,
      status: 'payment_failed',
    });
  });

  it('marks the order payment_failed and answers 503 when payment-service is down', async () => {
    const stoppedPaymentUrl = await fakePaymentService(approve);
    const stopped = servers.pop();
    await new Promise((resolve) => stopped?.close(resolve));
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: stoppedPaymentUrl,
    });

    const response = await placeOrder(baseUrl, validOrder);

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      ...validOrder,
      status: 'payment_failed',
    });
  });

  it('marks the order payment_unknown and answers 504 when payment answers after the timeout', async () => {
    const baseUrl = await startOrderService({
      userServiceUrl: await fakeUserService(),
      paymentServiceUrl: await fakePaymentService((req, res) => {
        setTimeout(() => approve(req, res, () => undefined), 500);
      }),
      upstreamTimeoutMs: 100,
    });

    const startedAt = performance.now();
    const response = await placeOrder(baseUrl, validOrder);
    const elapsedMs = performance.now() - startedAt;

    expect(response.status).toBe(504);
    expect(await response.json()).toMatchObject({
      ...validOrder,
      status: 'payment_unknown',
    });
    expect(elapsedMs).toBeLessThan(400);
  });
});
