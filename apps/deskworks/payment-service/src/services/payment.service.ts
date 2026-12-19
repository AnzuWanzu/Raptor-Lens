import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import type { PaymentApproved, PaymentRequest } from '@deskworks/contracts';
import type { PaymentConfig } from '../config';
import type { PaymentRepository } from '../repositories/payment.repository';

/** What happened to a charge, in business terms. The route turns it into a status code. */
export type ChargeResult =
  | { kind: 'approved'; payment: PaymentApproved }
  | { kind: 'declined' }
  | { kind: 'processor_error' };

/** Business rules for taking money, plus the fault injection used to test the shop. */
export class PaymentService {
  constructor(
    private readonly config: PaymentConfig,
    private readonly payments: PaymentRepository,
  ) {}

  async charge({ orderId, amount }: PaymentRequest): Promise<ChargeResult> {
    const log = (message: string) =>
      console.log(`[payment-service] order=${orderId} ${message}`);

    log(`charging ${amount}`);
    await sleep(this.config.delayMs);

    if (this.config.random() < this.config.failureRate) {
      log('failed (injected)');
      return { kind: 'processor_error' };
    }
    if (amount > this.config.declineAbove) {
      log('declined');
      return { kind: 'declined' };
    }

    const payment: PaymentApproved = {
      paymentId: `pay_${randomUUID()}`,
      orderId,
      status: 'approved',
    };
    await this.payments.save(payment);
    log('approved');
    return { kind: 'approved', payment };
  }
}
