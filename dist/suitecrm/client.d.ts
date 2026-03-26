import { NormalizedModuleMetadata, NormalizedFieldMetadata } from './types.js';
export declare class SuiteCrmClient {
    private auth;
    private client;
    constructor();
    private getHeader;
    clearAuth(): void;
    healthcheck(): Promise<{
        status: string;
        latency?: number;
    }>;
    private circuitBreaker;
    private handleError;
    getDropdowns(): Promise<Record<string, Record<string, string>>>;
    getModules(forceRefresh?: boolean): Promise<NormalizedModuleMetadata[]>;
    getModuleFields(moduleName: string, forceRefresh?: boolean): Promise<NormalizedFieldMetadata[]>;
}
export declare const suiteCrmClient: SuiteCrmClient;
