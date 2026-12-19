import { randomUUID } from 'node:crypto';
import type { Order, OrderStatus, PlaceOrderRequest } from '@deskworks/contracts';
import type { PaymentAttempt, PaymentClient } from '../clients/payment.client';
import type { UserClient } from '../clients/user.client';
import type { OrderRepository } from '../repositories/order.repository';

export type PlaceOrderResult =
  | { kind: 'user_not_found' }
  | { kind: 'placed'; order: Order; payment: PaymentAttempt };

/** What each payment outcome means for the order. */
const statusFor: Record<PaymentAttempt['kind'], OrderStatus> = {
  approved: 'confirmed',
  declined: 'payment_declined',
  error: 'payment_failed',
  unreachable: 'payment_failed',
  // Payment may still finish after we stop waiting, so we can't say it failed.
  timeout: 'payment_unknown',
};

function describe(attempt: PaymentAttempt): string {
  switch (attempt.kind) {
    case 'approved':
      return 'confirmed';
    case 'declined':
      return 'payment declined';
    case 'error':
      return `payment failed with ${attempt.status}`;
    case 'unreachable':
      return 'payment unreachable';
    case 'timeout':
      return 'payment timed out, outcome unknown';
  }
}

/** The checkout: check the customer, take the money, record what happened. */
export class OrderService {
  constructor(
    private readonly users: UserClient,
    private readonly payments: PaymentClient,
    private readonly orders: OrderRepository,
  ) {}

  async placeOrder({ userId, items, amount }: PlaceOrderRequest): Promise<PlaceOrderResult> {
    const orderId = `ord_${randomUUID()}`;
    const log = (message: string) =>
      console.log(`[order-service] order=${orderId} ${message}`);

    log(`checking user ${userId}`);
    if (!(await this.users.exists(userId))) {
      log('user not found');
      // Nothing to record: no customer, no order.
      return { kind: 'user_not_found' };
    }

    log(`calling payment for ${amount}`);
    const payment = await this.payments.charge({ orderId, amount });
    log(describe(payment));

    const order: Order = {
      orderId,
      userId,
      items,
      amount,
      status: statusFor[payment.kind],
      createdAt: new Date().toISOString(),
    };
    await this.orders.save(order);
    return { kind: 'placed', order, payment };
  }

  listOrders(userId: string): Promise<Order[]> {
    return this.orders.findByUserId(userId);
  }

  getOrder(orderId: string): Promise<Order | undefined> {
    return this.orders.findById(orderId);
  }
}
