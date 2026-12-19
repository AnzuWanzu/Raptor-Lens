/** How payment-service behaves. The failure knobs are what Raptor Lens will watch. */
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

export const defaultPaymentConfig: PaymentConfig = {
  declineAbove: Number.POSITIVE_INFINITY,
  failureRate: 0,
  random: Math.random,
  delayMs: 0,
};

export interface PaymentServiceConfig {
  port: number;
  payment: Partial<PaymentConfig>;
}

/** Everything payment-service reads from the environment, read in one place. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): PaymentServiceConfig {
  return {
    port: Number(env.PORT ?? 3103),
    payment: {
      failureRate: Number(env.PAYMENT_FAILURE_RATE ?? 0),
      delayMs: Number(env.PAYMENT_DELAY_MS ?? 0),
      declineAbove: Number(env.PAYMENT_DECLINE_ABOVE ?? 10_000),
    },
  };
}
