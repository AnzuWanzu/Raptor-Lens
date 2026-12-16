import type {
  ApiError,
  Order,
  PlaceOrderRequest,
  PlaceOrderResponse,
} from '@deskworks/contracts';
import { Router, type Request, type Response } from 'express';
import type { PaymentAttempt } from '../clients/payment.client';
import type { OrderService } from '../services/order.service';

/**
 * The HTTP status tells the caller what happened to the money, so the storefront
 * can say the right thing without reading the body.
 */
const httpStatusFor: Record<PaymentAttempt['kind'], number> = {
  approved: 201,
  declined: 402,
  error: 502,
  unreachable: 503,
  timeout: 504,
};

/** HTTP layer: turns requests into service calls and results into status codes. */
export function ordersRouter(service: OrderService): Router {
  const router = Router();

  router.post(
    '/',
    async (
      req: Request<unknown, unknown, PlaceOrderRequest>,
      res: Response<PlaceOrderResponse | ApiError>,
    ) => {
      const result = await service.placeOrder(req.body);
      if (result.kind === 'user_not_found') {
        res.status(404).json({ error: 'user not found' });
        return;
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- createdAt is for the history, not this answer
      const { createdAt, ...order } = result.order;
      res.status(httpStatusFor[result.payment.kind]).json(order);
    },
  );

  router.get('/', async (req, res: Response<Order[] | ApiError>) => {
    const { userId } = req.query;
    if (typeof userId !== 'string' || !userId) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }
    res.json(await service.listOrders(userId));
  });

  router.get('/:id', async (req, res: Response<Order | ApiError>) => {
    const order = await service.getOrder(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'order not found' });
      return;
    }
    res.json(order);
  });

  return router;
}
