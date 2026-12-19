import type {
  ApiError,
  PaymentApproved,
  PaymentDeclined,
} from '@deskworks/contracts';
import { Router, type Response } from 'express';
import type { PaymentService } from '../services/payment.service';

type PaymentResponse = Response<PaymentApproved | PaymentDeclined | ApiError>;

/** HTTP layer: checks the request, calls the service, and picks the status code. */
export function paymentsRouter(service: PaymentService): Router {
  const router = Router();

  router.post('/', async (req, res: PaymentResponse) => {
    const { orderId, amount } = req.body ?? {};
    if (typeof orderId !== 'string' || typeof amount !== 'number') {
      res.status(400).json({ error: 'orderId and amount are required' });
      return;
    }

    const result = await service.charge({ orderId, amount });
    switch (result.kind) {
      case 'approved':
        res.status(201).json(result.payment);
        return;
      case 'declined':
        res.status(402).json({ orderId, status: 'declined' });
        return;
      case 'processor_error':
        res.status(500).json({ error: 'payment processor error' });
        return;
    }
  });

  return router;
}
