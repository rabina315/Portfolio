/**
 * Process-wide token-bucket rate limiter (Singleton).
 *
 * Tokens refill continuously at `refillPerSecond` up to `capacity`.
 * Used to throttle AI terminal queries without coupling to React.
 *
 * Time per `tryConsume`: O(1).
 */
export class RateLimiter {
  private static instance: RateLimiter | undefined;

  private tokens: number;
  private lastRefillMs: number;

  private constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
  ) {
    this.tokens = capacity;
    this.lastRefillMs = Date.now();
  }

  static getInstance(): RateLimiter {
    if (RateLimiter.instance === undefined) {
      RateLimiter.instance = new RateLimiter(8, 0.5);
    }
    return RateLimiter.instance;
  }

  /**
   * Attempt to spend `cost` tokens. Returns whether the call is allowed.
   */
  tryConsume(cost: number = 1): boolean {
    if (cost <= 0) {
      return true;
    }

    this.refill();
    if (this.tokens < cost) {
      return false;
    }

    this.tokens -= cost;
    return true;
  }

  remainingTokens(): number {
    this.refill();
    return this.tokens;
  }

  retryAfterMs(cost: number = 1): number {
    this.refill();
    if (this.tokens >= cost) {
      return 0;
    }
    const deficit = cost - this.tokens;
    return Math.ceil((deficit / this.refillPerSecond) * 1000);
  }

  private refill(): void {
    const now = Date.now();
    const elapsedMs = now - this.lastRefillMs;
    if (elapsedMs <= 0) {
      return;
    }

    const added = (elapsedMs / 1000) * this.refillPerSecond;
    this.tokens = Math.min(this.capacity, this.tokens + added);
    this.lastRefillMs = now;
  }
}
