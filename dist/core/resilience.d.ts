export interface ResilienceMetrics {
    metadataRefreshCount: number;
    forcedRefreshCount: number;
    deduplicatedCount: number;
    rateLimitHits: number;
    authRetries: number;
    circuitBreakerTrips: number;
}
export declare const metrics: ResilienceMetrics;
export declare function singleFlight<T>(key: string, fn: () => Promise<T>): Promise<T>;
export declare class CircuitBreaker {
    private threshold;
    private resetTimeoutMs;
    private failures;
    private lastFailureTime;
    private state;
    constructor(threshold?: number, resetTimeoutMs?: number);
    execute<T>(fn: () => Promise<T>, fallback?: () => T | Promise<T>): Promise<T>;
    private recordFailure;
    private reset;
}
export declare function withExponentialBackoff<T>(fn: () => Promise<T>, maxRetries?: number, baseDelayMs?: number): Promise<T>;
export declare function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean;
