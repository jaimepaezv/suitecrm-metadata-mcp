import axios from 'axios';
import { env } from '../config/env.js';
import { SuiteCrmAuth } from './auth.js';
import { normalizeModule, normalizeField } from './normalizers.js';
import { logger } from '../core/logger.js';
import { SuiteCrmApiError, NotFoundError, UpstreamTimeoutError, } from '../core/errors.js';
import { metadataCache } from '../core/cache.js';
import { CircuitBreaker, isRateLimited, singleFlight, withExponentialBackoff } from '../core/resilience.js';
export class SuiteCrmClient {
    auth;
    client;
    constructor() {
        this.auth = new SuiteCrmAuth(env.SUITECRM_BASE_URL);
        this.client = axios.create({
            baseURL: env.SUITECRM_BASE_URL.replace(/\/+$/, ''),
            timeout: env.SUITECRM_TIMEOUT_MS,
        });
    }
    async getHeader() {
        const token = await this.auth.getAccessToken();
        return {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
        };
    }
    // Used primarily for testing
    clearAuth() {
        this.auth.clearToken();
    }
    async healthcheck() {
        const start = Date.now();
        try {
            await this.auth.getAccessToken();
            const latency = Date.now() - start;
            return { status: 'OK', latency };
        }
        catch (error) {
            return { status: 'FAIL' };
        }
    }
    circuitBreaker = new CircuitBreaker();
    handleError(error, context) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ECONNABORTED') {
                return new UpstreamTimeoutError(`Timeout during ${context}`);
            }
            if (error.response?.status === 404) {
                return new NotFoundError(`${context} resource not found`);
            }
            return new SuiteCrmApiError(`SuiteCRM API Error (${context}): ${error.message}`, error.response?.status, error.response?.data);
        }
        return error;
    }
    async getDropdowns() {
        const cacheKey = 'dropdowns:global';
        const cached = metadataCache.get(cacheKey);
        if (cached)
            return cached.data;
        return singleFlight(cacheKey, async () => {
            return this.circuitBreaker.execute(async () => {
                return withExponentialBackoff(async () => {
                    try {
                        logger.info('Fetching global dropdowns from SuiteCRM...');
                        const headers = await this.getHeader();
                        // Try modern GraphQL/Languages endpoints
                        // Fallback gracefully if not standard
                        const response = await this.client.get('/api/v8/modules/meta/languages', { headers, validateStatus: (status) => status < 500 });
                        if (response.status === 404) {
                            logger.warn('Dropdowns endpoint not found in this SuiteCRM version. Skipping global overrides.');
                            metadataCache.set(cacheKey, {});
                            return {};
                        }
                        const dropdowns = response.data?.data?.app_list_strings || {};
                        metadataCache.set(cacheKey, dropdowns);
                        return dropdowns;
                    }
                    catch (error) {
                        logger.error('Failed to fetch global dropdowns', { error });
                        return {}; // fail safe
                    }
                });
            }, () => ({})); // Circuit breaker fallback
        });
    }
    async getModules(forceRefresh = false) {
        const cacheKey = 'modules';
        if (forceRefresh && isRateLimited('refresh:modules', 5, 60000)) {
            throw new Error('Rate limit exceeded for forced metadata refresh');
        }
        if (!forceRefresh) {
            const cached = metadataCache.get(cacheKey);
            if (cached)
                return cached.data;
        }
        return singleFlight(cacheKey, async () => {
            return this.circuitBreaker.execute(async () => {
                return withExponentialBackoff(async () => {
                    try {
                        logger.info('Fetching module list from SuiteCRM...');
                        const headers = await this.getHeader();
                        const response = await this.client.get('/Api/V8/meta/modules', { headers });
                        const responseData = response.data.data || [];
                        const rawModules = Array.isArray(responseData)
                            ? responseData
                            : Object.values(responseData);
                        const normalized = rawModules.map(normalizeModule);
                        metadataCache.set(cacheKey, normalized);
                        return normalized;
                    }
                    catch (error) {
                        throw this.handleError(error, 'getModules');
                    }
                });
            }, () => {
                // Fallback to stale cache if available
                const stale = metadataCache.get(cacheKey);
                if (stale) {
                    logger.warn('[CircuitBreaker] Returning stale module cache');
                    return stale.data;
                }
                throw new Error('Circuit Breaker OPEN and no stale cache available for modules.');
            });
        });
    }
    async getModuleFields(moduleName, forceRefresh = false) {
        const cacheKey = `fields:${moduleName}`;
        if (forceRefresh && isRateLimited(`refresh:fields:${moduleName}`, 5, 60000)) {
            throw new Error('Rate limit exceeded for forced field refresh');
        }
        if (!forceRefresh) {
            const cached = metadataCache.get(cacheKey);
            if (cached)
                return cached.data;
        }
        return singleFlight(cacheKey, async () => {
            return this.circuitBreaker.execute(async () => {
                return withExponentialBackoff(async () => {
                    try {
                        logger.info(`Fetching field metadata for module: ${moduleName}...`);
                        const headers = await this.getHeader();
                        const response = await this.client.get(`/Api/V8/meta/fields/${moduleName}`, { headers });
                        const responseData = response.data.data || {};
                        const fieldsArray = Array.isArray(responseData)
                            ? responseData
                            : Object.values(responseData);
                        let normalized = fieldsArray
                            .filter(field => field && typeof field === 'object')
                            .map(field => normalizeField(moduleName, field));
                        // Run Dropdowns Resolution
                        const globalDropdowns = await this.getDropdowns();
                        normalized = normalized.map(field => {
                            if (field.unresolvedDropdownKey && globalDropdowns[field.unresolvedDropdownKey]) {
                                const map = globalDropdowns[field.unresolvedDropdownKey];
                                field.options = Object.entries(map).map(([value, label]) => ({ value, label }));
                                delete field.unresolvedDropdownKey; // Successfully resolved
                            }
                            return field;
                        });
                        metadataCache.set(cacheKey, normalized);
                        return normalized;
                    }
                    catch (error) {
                        if (axios.isAxiosError(error) && error.response?.status === 404) {
                            throw new NotFoundError(`Module '${moduleName}' not found`);
                        }
                        throw this.handleError(error, `getModuleFields:${moduleName}`);
                    }
                });
            }, () => {
                // Fallback to stale cache if available
                const stale = metadataCache.get(cacheKey);
                if (stale) {
                    logger.warn(`[CircuitBreaker] Returning stale field cache for ${moduleName}`);
                    return stale.data;
                }
                throw new Error(`Circuit Breaker OPEN and no stale cache available for fields of ${moduleName}.`);
            });
        });
    }
}
export const suiteCrmClient = new SuiteCrmClient();
//# sourceMappingURL=client.js.map