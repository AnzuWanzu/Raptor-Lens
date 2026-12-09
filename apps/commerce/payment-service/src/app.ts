import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import express from 'express';

export interface PaymentConfig {
  /** Amounts above this are declined with 402, a business failure. */
  declineAbove: number;
  /** Fraction (0 to 1) of requests that fail with 500, a system failure. */
  failureRate: number;
  /** Source of randomness for the failure roll. Injected so tests can be exact. */
  random: () => number;
  /** How long to wait before answering, to simulate a slow processor. */
  delayMs: number;
}

const defaults: PaymentConfig = {
  declineAbove: Number.POSITIVE_INFINITY,
  failureRate: 0,
  random: Math.random,
  delayMs: 0,
};

export function createApp(overrides: Partial<PaymentConfig> = {}) {
  const config = { ...defaults, ...overrides };
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'payment-service', status: 'ok' });
  });

  app.post('/payments', async (req, res) => {
    const { orderId, amount } = req.body ?? {};
    if (typeof orderId !== 'string' || typeof amount !== 'number') {
      res.status(400).json({ error: 'orderId and amount are required' });
      return;
    }
    console.log(`[payment-service] order=${orderId} charging ${amount}`);
    await sleep(config.delayMs);
    if (config.random() < config.failureRate) {
      console.log(`[payment-service] order=${orderId} failed (injected)`);
      res.status(500).json({ error: 'payment processor error' });
      return;
    }
    if (amount > config.declineAbove) {
      console.log(`[payment-service] order=${orderId} declined`);
      res.status(402).json({ orderId, status: 'declined' });
      return;
    }
    console.log(`[payment-service] order=${orderId} approved`);
    res.status(201).json({
      paymentId: `pay_${randomUUID()}`,
      orderId,
      status: 'approved',
    });
  });

  return app;
}
