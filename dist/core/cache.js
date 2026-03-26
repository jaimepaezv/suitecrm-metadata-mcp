import { LRUCache } from 'lru-cache';
import { env } from '../config/env.js';
import { logger } from './logger.js';
export class MetadataCache {
    cache;
    constructor(ttlMs = env.SUITECRM_CACHE_TTL_MS) {
        this.cache = new LRUCache({
            max: 500, // Maximum items
            ttl: ttlMs,
        });
    }
    get(key) {
        const data = this.cache.get(key);
        if (data === undefined) {
            return null;
        }
        logger.debug(`Cache hit for key: ${key}`);
        return {
            data,
            timestamp: new Date(),
            isHit: true,
        };
    }
    set(key, data) {
        logger.debug(`Cache set for key: ${key}`);
        this.cache.set(key, data);
    }
    delete(key) {
        logger.debug(`Cache delete for key: ${key}`);
        this.cache.delete(key);
    }
    clear() {
        logger.info('Cache cleared');
        this.cache.clear();
    }
}
export const metadataCache = new MetadataCache();
//# sourceMappingURL=cache.js.map