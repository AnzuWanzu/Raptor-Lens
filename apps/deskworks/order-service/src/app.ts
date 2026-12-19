import express, { type ErrorRequestHandler } from 'express';
import { HttpPaymentClient } from './clients/payment.client';
import { HttpUserClient } from './clients/user.client';
import type { OrderConfig } from './config';
import {
  InMemoryOrderRepository,
  type OrderRepository,
} from './repositories/order.repository';
import { ordersRouter } from './routes/orders.routes';
import { OrderService } from './services/order.service';

export type { OrderConfig } from './config';

const defaults = { upstreamTimeoutMs: 2000 };

/** Wires the layers together. Tests point the clients at fake services. */
export function createApp(
  overrides: Omit<OrderConfig, 'upstreamTimeoutMs'> & Partial<OrderConfig>,
  orders: OrderRepository = new InMemoryOrderRepository(),
) {
  const config: OrderConfig = { ...defaults, ...overrides };
  const service = new OrderService(
    new HttpUserClient(config.userServiceUrl, config.upstreamTimeoutMs),
    new HttpPaymentClient(config.paymentServiceUrl, config.upstreamTimeoutMs),
    orders,
  );

  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'order-service', status: 'ok' });
  });

  app.use('/orders', ordersRouter(service));

  // Express knows an error handler by its four arguments, so _next has to stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('[order-service]', error);
    res.status(500).json({ error: 'internal error' });
  };
  app.use(onError);

  return app;
}
