/**
 * SuiteCRM Metadata MCP Base Error
 */
export declare abstract class BaseError extends Error {
    name: string;
    details?: any | undefined;
    constructor(name: string, message: string, details?: any | undefined);
}
export declare class ConfigurationError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class AuthenticationError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class AuthorizationError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class NotFoundError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class RateLimitError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class UpstreamTimeoutError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class UpstreamProtocolError extends BaseError {
    constructor(message: string, details?: any);
}
export declare class SuiteCrmApiError extends BaseError {
    status?: number | undefined;
    constructor(message: string, status?: number | undefined, details?: any);
}
export declare class CacheError extends BaseError {
    constructor(message: string, details?: any);
}
