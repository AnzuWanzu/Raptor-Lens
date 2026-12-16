import { randomUUID } from 'node:crypto';
import express from 'express';

export interface OrderConfig {
  userServiceUrl: string;
  paymentServiceUrl: string;
  /** How long to wait for user-service or payment-service before giving up. */
  upstreamTimeoutMs: number;
}

const defaults = { upstreamTimeoutMs: 2000 };

export type OrderStatus =
  | 'confirmed'
  | 'payment_declined'
  | 'payment_failed'
  | 'payment_unknown';

export interface StoredOrder {
  orderId: string;
  userId: string;
  items: unknown;
  amount: unknown;
  status: OrderStatus;
  createdAt: string;
}

export function createApp(
  overrides: Omit<OrderConfig, 'upstreamTimeoutMs'> & Partial<OrderConfig>,
) {
  const config: OrderConfig = { ...defaults, ...overrides };
  const app = express();
  app.use(express.json());
  // In memory, so the history is lost on restart. A database is a later step.
  const orders: StoredOrder[] = [];

  app.get('/health', (_req, res) => {
    res.json({ service: 'order-service', status: 'ok' });
  });

  app.post('/orders', async (req, res) => {
    const { userId, items, amount } = req.body;
    const orderId = `ord_${randomUUID()}`;
    const log = (message: string) =>
      console.log(`[order-service] order=${orderId} ${message}`);

    log(`checking user ${userId}`);

    const userResponse = await fetch(
      `${config.userServiceUrl}/users/${encodeURIComponent(userId)}`,
      { signal: AbortSignal.timeout(config.upstreamTimeoutMs) },
    );
    if (userResponse.status === 404) {
      log('user not found');
      res.status(404).json({ error: 'user not found' });
      return;
    }
    const order = { orderId, userId, items, amount };
    /** Records the order with its outcome, then answers the caller. */
    const finish = (httpStatus: number, status: OrderStatus) => {
      orders.push({ ...order, status, createdAt: new Date().toISOString() });
      res.status(httpStatus).json({ ...order, status });
    };

    log(`calling payment for ${amount}`);
    let paymentResponse: Response;
    try {
      paymentResponse = await fetch(`${config.paymentServiceUrl}/payments`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ orderId, amount }),
        signal: AbortSignal.timeout(config.upstreamTimeoutMs),
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        log('payment timed out, outcome unknown');
        // Payment may still finish after we stop waiting, so we can't say it failed.
        finish(504, 'payment_unknown');
        return;
      }
      log('payment unreachable');
      // No HTTP response at all: the request never reached payment, so nothing was charged.
      finish(503, 'payment_failed');
      return;
    }

    if (paymentResponse.status === 402) {
      log('payment declined');
      finish(402, 'payment_declined');
      return;
    }
    if (!paymentResponse.ok) {
      // fetch resolves on any HTTP status, so a 500 from payment lands here, not in a catch.
      log(`payment failed with ${paymentResponse.status}`);
      finish(502, 'payment_failed');
      return;
    }
    log('confirmed');
    finish(201, 'confirmed');
  });

  app.get('/orders', (req, res) => {
    const { userId } = req.query;
    if (typeof userId !== 'string' || !userId) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }
    res.json(orders.filter((order) => order.userId === userId).reverse());
  });

  app.get('/orders/:id', (req, res) => {
    const order = orders.find((candidate) => candidate.orderId === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'order not found' });
      return;
    }
    res.json(order);
  });

  return app;
}
