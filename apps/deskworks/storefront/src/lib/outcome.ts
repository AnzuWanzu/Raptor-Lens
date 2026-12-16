import type { CheckoutResult } from './api';

export type OutcomeKind = 'confirmed' | 'declined' | 'failed' | 'unknown' | 'no-account' | 'offline';

export interface Outcome {
  kind: OutcomeKind;
  title: string;
  message: string;
  /** Whether the cart should be emptied: only when the order went through. */
  clearCart: boolean;
  /** Whether trying again is sensible. */
  canRetry: boolean;
}

/**
 * Turns order-service's answer into words for the shopper. Each status maps
 * to one branch of the checkout path in order-service/src/app.ts.
 */
export function describeOutcome(result: CheckoutResult): Outcome {
  switch (result.httpStatus) {
    case 201:
      return { kind: 'confirmed', title: 'Order confirmed', message: 'Payment went through. Your desk is about to get better.', clearCart: true, canRetry: false };
    case 402:
      return { kind: 'declined', title: 'Payment declined', message: 'Your bank declined this amount. Try a smaller order, or another card.', clearCart: false, canRetry: true };
    case 404:
      return { kind: 'no-account', title: "We couldn't find your account", message: 'This customer account does not exist, so nothing was charged. Pick another account and try again.', clearCart: false, canRetry: true };
    case 502:
      return { kind: 'failed', title: 'Payment failed', message: 'The payment processor had an error. Nothing was charged. Please try again.', clearCart: false, canRetry: true };
    case 503:
      return { kind: 'failed', title: 'Payment is unavailable', message: "We couldn't reach the payment service, so nothing was charged. Please try again in a moment.", clearCart: false, canRetry: true };
    case 504:
      return { kind: 'unknown', title: "We're not sure your payment went through", message: "Payment took too long to answer. It may still go through, so check your orders before paying again.", clearCart: false, canRetry: false };
    case null:
      return { kind: 'offline', title: "The shop isn't answering", message: 'order-service could not be reached. Is it running?', clearCart: false, canRetry: true };
    default:
      return { kind: 'failed', title: 'Something went wrong', message: result.body.error ?? `The shop answered ${result.httpStatus}.`, clearCart: false, canRetry: true };
  }
}

export const STATUS_TEXT = {
  confirmed: 'Confirmed',
  payment_declined: 'Payment declined',
  payment_failed: 'Payment failed',
  payment_unknown: 'Payment unknown',
} as const;
