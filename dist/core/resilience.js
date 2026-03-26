import { logger } from './logger.js';
export const metrics = {
    metadataRefreshCount: 0,
    forcedRefreshCount: 0,
    deduplicatedCount: 0,
    rateLimitHits: 0,
    authRetries: 0,
    circuitBreakerTrips: 0
};
// --- Single Flight Deduplication ---
const flights = new Map();
export async function singleFlight(key, fn) {
    if (flights.has(key)) {
        metrics.deduplicatedCount++;
        logger.debug(`[SingleFlight] Deduplicating request for key: ${key}`);
        return flights.get(key);
    }
    const promise = fn().finally(() => {
        flights.delete(key);
    });
    flights.set(key, promise);
    return promise;
}
// --- Circuit Breaker ---
export class CircuitBreaker {
    threshold;
    resetTimeoutMs;
    failures = 0;
    lastFailureTime = 0;
    state = 'CLOSED';
    constructor(threshold = 5, resetTimeoutMs = 30000) {
        this.threshold = threshold;
        this.resetTimeoutMs = resetTimeoutMs;
    }
    async execute(fn, fallback) {
        if (this.state === 'OPEN') {
            if (Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
                this.state = 'HALF_OPEN';
            }
            else {
                metrics.circuitBreakerTrips++;
                if (fallback) {
                    logger.warn('[CircuitBreaker] Open. Returning fallback.');
                    return fallback();
                }
                throw new Error('Circuit Breaker is OPEN. Upstream failing.');
            }
        }
        try {
            const result = await fn();
            if (this.state === 'HALF_OPEN') {
                this.reset();
            }
            return result;
        }
        catch (err) {
            this.recordFailure();
            if (fallback && this.state === 'OPEN') {
                logger.warn('[CircuitBreaker] Tripped. Returning fallback.');
                return fallback();
            }
            throw err;
        }
    }
    recordFailure() {
        this.failures++;
        this.lastFailureTime = Date.now();
        if (this.failures >= this.threshold) {
            this.state = 'OPEN';
        }
    }
    reset() {
        this.failures = 0;
        this.state = 'CLOSED';
        logger.info('[CircuitBreaker] Reset to CLOSED.');
    }
}
// --- Exponential Backoff ---
export async function withExponentialBackoff(fn, maxRetries = 3, baseDelayMs = 500) {
    let attempt = 0;
    while (true) {
        try {
            return await fn();
        }
        catch (err) {
            attempt++;
            const isRetryable = err.status === 429 || err.status >= 500 || err.code === 'ECONNABORTED';
            if (!isRetryable || attempt >= maxRetries) {
                throw err;
            }
            if (err.status === 429) {
                metrics.rateLimitHits++;
            }
            else if (err.status === 401) {
                metrics.authRetries++;
            }
            // Exponential backoff with jitter
            const delay = Math.min(baseDelayMs * Math.pow(2, attempt) + Math.random() * 100, 5000);
            logger.warn(`[Backoff] Attempt ${attempt} failed. Retrying in ${Math.round(delay)}ms...`);
            await new Promise(r => setTimeout(r, delay));
        }
    }
}
// --- Rate Limiter for Force Refresh ---
const refreshTokens = new Map();
export function isRateLimited(key, maxRequests, windowMs) {
    const now = Date.now();
    const times = refreshTokens.get(key) || [];
    // Filter out timestamps outside the window
    const validTimes = times.filter(t => now - t < windowMs);
    if (validTimes.length >= maxRequests) {
        metrics.rateLimitHits++;
        logger.warn(`[RateLimiter] Hit limit for ${key}`);
        return true; // Limited
    }
    validTimes.push(now);
    refreshTokens.set(key, validTimes);
    return false; // Allowed
}
//# sourceMappingURL=resilience.js.map