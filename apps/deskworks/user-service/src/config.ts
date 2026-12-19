/** Everything user-service reads from the environment, read in one place. */
export interface UserServiceConfig {
  port: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): UserServiceConfig {
  return {
    port: Number(env.PORT ?? 3101),
  };
}
