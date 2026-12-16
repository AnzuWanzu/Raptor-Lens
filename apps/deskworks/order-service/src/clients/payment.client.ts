import type { PaymentRequest } from '@deskworks/contracts';

/**
 * Every way a call to payment-service can end. They matter because each one means
 * something different for the shopper's money:
 * - approved: charged.
 * - declined: payment-service refused the amount. Not charged.
 * - error: payment-service answered with a 5xx. Not charged.
 * - unreachable: no answer at all, so the request never arrived. Not charged.
 * - timeout: we stopped waiting. It may still go through, so we can't say.
 */
export type PaymentAttempt =
  | { kind: 'approved' }
  | { kind: 'declined' }
  | { kind: 'error'; status: number }
  | { kind: 'unreachable' }
  | { kind: 'timeout' };

/** How order-service asks payment-service to take money. */
export interface PaymentClient {
  charge(request: PaymentRequest): Promise<PaymentAttempt>;
}

export class HttpPaymentClient implements PaymentClient {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
  ) {}

  async charge(request: PaymentRequest): Promise<PaymentAttempt> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        return { kind: 'timeout' };
      }
      return { kind: 'unreachable' };
    }

    if (response.status === 402) {
      return { kind: 'declined' };
    }
    if (!response.ok) {
      // fetch resolves on any HTTP status, so a 500 from payment lands here, not in a catch.
      return { kind: 'error', status: response.status };
    }
    return { kind: 'approved' };
  }
}
