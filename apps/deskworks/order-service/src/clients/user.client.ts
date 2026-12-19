/** How order-service asks user-service about a customer. */
export interface UserClient {
  /** False only when user-service says the customer doesn't exist. */
  exists(userId: string): Promise<boolean>;
}

export class HttpUserClient implements UserClient {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
  ) {}

  async exists(userId: string): Promise<boolean> {
    const response = await fetch(
      `${this.baseUrl}/users/${encodeURIComponent(userId)}`,
      { signal: AbortSignal.timeout(this.timeoutMs) },
    );
    return response.status !== 404;
  }
}
