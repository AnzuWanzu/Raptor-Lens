import express, { type ErrorRequestHandler } from 'express';
import { defaultPaymentConfig, type PaymentConfig } from './config';
import {
  InMemoryPaymentRepository,
  type PaymentRepository,
} from './repositories/payment.repository';
import { paymentsRouter } from './routes/payments.routes';
import { PaymentService } from './services/payment.service';

export type { PaymentConfig } from './config';

/** Wires the layers together. Tests pass config to force declines, failures and delays. */
export function createApp(
  overrides: Partial<PaymentConfig> = {},
  payments: PaymentRepository = new InMemoryPaymentRepository(),
) {
  const config: PaymentConfig = { ...defaultPaymentConfig, ...overrides };
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'payment-service', status: 'ok' });
  });

  app.use('/payments', paymentsRouter(new PaymentService(config, payments)));

  // Express knows an error handler by its four arguments, so _next has to stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('[payment-service]', error);
    res.status(500).json({ error: 'internal error' });
  };
  app.use(onError);

  return app;
}
