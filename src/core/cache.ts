import { LRUCache } from 'lru-cache';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  isHit: boolean;
}

export class MetadataCache {
  private cache: LRUCache<string, any>;

  constructor(ttlMs: number = env.SUITECRM_CACHE_TTL_MS) {
    this.cache = new LRUCache<string, any>({
      max: 500, // Maximum items
      ttl: ttlMs,
    });
  }

  get<T>(key: string): CacheEntry<T> | null {
    const data = this.cache.get(key) as T;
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

  set<T>(key: string, data: T): void {
    logger.debug(`Cache set for key: ${key}`);
    this.cache.set(key, data);
  }

  delete(key: string): void {
    logger.debug(`Cache delete for key: ${key}`);
    this.cache.delete(key);
  }

  clear(): void {
    logger.info('Cache cleared');
    this.cache.clear();
  }
}

export const metadataCache = new MetadataCache();
