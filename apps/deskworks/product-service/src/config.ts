/** Everything product-service reads from the environment, read in one place. */
export interface ProductServiceConfig {
  port: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ProductServiceConfig {
  return {
    port: Number(env.PORT ?? 3104),
  };
}
