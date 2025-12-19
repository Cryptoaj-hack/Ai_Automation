export const circuitBreakerConfig = {
  timeout: 10000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
  volumeThreshold: 10,
  rollingCountTimeout: 10000,
};

export const retryPolicyConfig = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  retryableErrors: [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'NETWORK_ERROR',
    'SERVICE_UNAVAILABLE',
  ],
};

export class CircuitBreaker {
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime: number | null = null;
  private nextAttemptTime: number | null = null;

  constructor(private config = circuitBreakerConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (
        this.nextAttemptTime &&
        Date.now() < this.nextAttemptTime
      ) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = 'HALF_OPEN';
    }

    try {
      const result = await Promise.race([
        fn(),
        this.timeout(),
      ]);

      this.onSuccess();
      return result as T;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private async timeout(): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('Circuit breaker timeout')),
        this.config.timeout,
      ),
    );
  }

  private onSuccess(): void {
    this.failureCount = 0;
    if (this.state === 'HALF_OPEN') {
      this.state = 'CLOSED';
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.config.volumeThreshold) {
      const failureRate =
        this.failureCount / (this.failureCount + this.successCount);
      if (
        failureRate * 100 >=
        this.config.errorThresholdPercentage
      ) {
        this.state = 'OPEN';
        this.nextAttemptTime =
          Date.now() + this.config.resetTimeout;
      }
    }
  }

  getState(): string {
    return this.state;
  }
}

export class RetryPolicy {
  constructor(private config = retryPolicyConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error;
    let delay = this.config.initialDelay;

    for (let attempt = 1; attempt <= this.config.maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        if (!this.isRetryable(error)) {
          throw error;
        }

        if (attempt === this.config.maxAttempts) {
          throw lastError;
        }

        await this.sleep(delay);
        delay = Math.min(
          delay * this.config.backoffMultiplier,
          this.config.maxDelay,
        );
      }
    }

    throw lastError!;
  }

  private isRetryable(error: any): boolean {
    if (!error) return false;

    const errorCode = error.code || error.message;
    return this.config.retryableErrors.some((retryableError) =>
      errorCode.includes(retryableError),
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export class FallbackProvider {
  private providers: Array<{
    name: string;
    execute: Function;
    priority: number;
  }> = [];

  registerProvider(
    name: string,
    execute: Function,
    priority: number = 10,
  ): void {
    this.providers.push({ name, execute, priority });
    this.providers.sort((a, b) => a.priority - b.priority);
  }

  async execute<T>(operation: string, ...args: any[]): Promise<T> {
    let lastError: Error;

    for (const provider of this.providers) {
      try {
        const result = await provider.execute(...args);
        return result;
      } catch (error) {
        lastError = error as Error;
        console.error(
          `Provider ${provider.name} failed for ${operation}:`,
          error,
        );
        continue;
      }
    }

    throw new Error(
      `All providers failed for ${operation}: ${lastError!.message}`,
    );
  }
}

export class SafeMode {
  private modes: Map<string, boolean> = new Map();

  enable(mode: string): void {
    this.modes.set(mode, true);
  }

  disable(mode: string): void {
    this.modes.set(mode, false);
  }

  isEnabled(mode: string): boolean {
    return this.modes.get(mode) || false;
  }

  async executeIfSafe<T>(
    mode: string,
    fn: () => Promise<T>,
    fallback?: () => Promise<T>,
  ): Promise<T> {
    if (this.isEnabled(mode)) {
      if (fallback) {
        return fallback();
      }
      throw new Error(`Operation blocked: ${mode} safe mode is enabled`);
    }
    return fn();
  }
}

export const safeModeManager = new SafeMode();
