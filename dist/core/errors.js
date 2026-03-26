/**
 * SuiteCRM Metadata MCP Base Error
 */
export class BaseError extends Error {
    name;
    details;
    constructor(name, message, details) {
        super(message);
        this.name = name;
        this.details = details;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
export class ConfigurationError extends BaseError {
    constructor(message, details) {
        super('ConfigurationError', message, details);
    }
}
export class AuthenticationError extends BaseError {
    constructor(message, details) {
        super('AuthenticationError', message, details);
    }
}
export class AuthorizationError extends BaseError {
    constructor(message, details) {
        super('AuthorizationError', message, details);
    }
}
export class NotFoundError extends BaseError {
    constructor(message, details) {
        super('NotFoundError', message, details);
    }
}
export class RateLimitError extends BaseError {
    constructor(message, details) {
        super('RateLimitError', message, details);
    }
}
export class UpstreamTimeoutError extends BaseError {
    constructor(message, details) {
        super('UpstreamTimeoutError', message, details);
    }
}
export class UpstreamProtocolError extends BaseError {
    constructor(message, details) {
        super('UpstreamProtocolError', message, details);
    }
}
export class SuiteCrmApiError extends BaseError {
    status;
    constructor(message, status, details) {
        super('SuiteCrmApiError', message, details);
        this.status = status;
    }
}
export class CacheError extends BaseError {
    constructor(message, details) {
        super('CacheError', message, details);
    }
}
//# sourceMappingURL=errors.js.map