import type { PaymentApproved } from '@deskworks/contracts';

/**
 * Where taken payments are recorded. Routes and services only see this interface,
 * so the in-memory version below can be swapped for a database without touching them.
 */
export interface PaymentRepository {
  save(payment: PaymentApproved): Promise<void>;
  findByOrderId(orderId: string): Promise<PaymentApproved | undefined>;
}

export class InMemoryPaymentRepository implements PaymentRepository {
  private readonly payments: PaymentApproved[] = [];

  async save(payment: PaymentApproved): Promise<void> {
    this.payments.push(payment);
  }

  async findByOrderId(orderId: string): Promise<PaymentApproved | undefined> {
    return this.payments.find((payment) => payment.orderId === orderId);
  }
}
