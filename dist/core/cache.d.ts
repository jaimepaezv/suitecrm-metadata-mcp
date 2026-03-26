export interface CacheEntry<T> {
    data: T;
    timestamp: Date;
    isHit: boolean;
}
export declare class MetadataCache {
    private cache;
    constructor(ttlMs?: number);
    get<T>(key: string): CacheEntry<T> | null;
    set<T>(key: string, data: T): void;
    delete(key: string): void;
    clear(): void;
}
export declare const metadataCache: MetadataCache;
