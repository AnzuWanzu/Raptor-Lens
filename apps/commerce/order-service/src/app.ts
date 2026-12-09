import { randomUUID } from 'node:crypto';
import express from 'express';

export interface OrderConfig {
  userServiceUrl: string;
  paymentServiceUrl: string;
  /** How long to wait for user-service or payment-service before giving up. */
  upstreamTimeoutMs: number;
}

const defaults = { upstreamTimeoutMs: 2000 };

export function createApp(
  overrides: Omit<OrderConfig, 'upstreamTimeoutMs'> & Partial<OrderConfig>,
) {
  const config: OrderConfig = { ...defaults, ...overrides };
  const app = express();
  app.use(express.json());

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
        res.status(504).json({ ...order, status: 'payment_unknown' });
        return;
      }
      log('payment unreachable');
      // No HTTP response at all: the request never reached payment, so nothing was charged.
      res.status(503).json({ ...order, status: 'payment_failed' });
      return;
    }

    if (paymentResponse.status === 402) {
      log('payment declined');
      res.status(402).json({ ...order, status: 'payment_declined' });
      return;
    }
    if (!paymentResponse.ok) {
      // fetch resolves on any HTTP status, so a 500 from payment lands here, not in a catch.
      log(`payment failed with ${paymentResponse.status}`);
      res.status(502).json({ ...order, status: 'payment_failed' });
      return;
    }
    log('confirmed');
    res.status(201).json({ ...order, status: 'confirmed' });
  });

  return app;
}
