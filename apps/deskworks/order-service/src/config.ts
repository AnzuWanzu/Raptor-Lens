export interface OrderConfig {
  userServiceUrl: string;
  paymentServiceUrl: string;
  /** How long to wait for user-service or payment-service before giving up. */
  upstreamTimeoutMs: number;
}

export interface OrderServiceConfig extends OrderConfig {
  port: number;
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

/** Everything order-service reads from the environment, read in one place. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): OrderServiceConfig {
  return {
    port: Number(env.PORT ?? 3102),
    userServiceUrl: required(env, 'USER_SERVICE_URL'),
    paymentServiceUrl: required(env, 'PAYMENT_SERVICE_URL'),
    upstreamTimeoutMs: Number(env.UPSTREAM_TIMEOUT_MS ?? 2000),
  };
}
