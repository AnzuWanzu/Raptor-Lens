/** A service answered, but with an error status. */
export class HttpError extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
    message = `${path} answered ${status}`,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * Worth asking again: no answer at all (fetch threw), or a gateway status. On a fresh
 * `pnpm start:shop`, Vite is up in a second but the services take a few more to build,
 * and until then the dev server's proxy answers 502.
 */
function isStartingUp(error: unknown): boolean {
  if (error instanceof HttpError) {
    return error.status === 502 || error.status === 503 || error.status === 504;
  }
  return error instanceof TypeError;
}

interface RetryOptions {
  attempts?: number;
  firstDelayMs?: number;
  /** Injected so tests don't really wait. */
  wait?: (ms: number) => Promise<void>;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Calls `call` until it works, doubling the pause each time, while the error looks like a service still starting. */
export async function retryWhileStarting<T>(
  call: () => Promise<T>,
  { attempts = 6, firstDelayMs = 500, wait = sleep }: RetryOptions = {},
): Promise<T> {
  let delay = firstDelayMs;
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= attempts || !isStartingUp(error)) throw error;
      await wait(delay);
      delay *= 2;
    }
  }
}
