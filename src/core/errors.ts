/**
 * SuiteCRM Metadata MCP Base Error
 */
export abstract class BaseError extends Error {
  constructor(public name: string, message: string, public details?: any) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ConfigurationError extends BaseError {
  constructor(message: string, details?: any) {
    super('ConfigurationError', message, details);
  }
}

export class AuthenticationError extends BaseError {
  constructor(message: string, details?: any) {
    super('AuthenticationError', message, details);
  }
}

export class AuthorizationError extends BaseError {
  constructor(message: string, details?: any) {
    super('AuthorizationError', message, details);
  }
}

export class NotFoundError extends BaseError {
  constructor(message: string, details?: any) {
    super('NotFoundError', message, details);
  }
}

export class RateLimitError extends BaseError {
  constructor(message: string, details?: any) {
    super('RateLimitError', message, details);
  }
}

export class UpstreamTimeoutError extends BaseError {
  constructor(message: string, details?: any) {
    super('UpstreamTimeoutError', message, details);
  }
}

export class UpstreamProtocolError extends BaseError {
  constructor(message: string, details?: any) {
    super('UpstreamProtocolError', message, details);
  }
}

export class SuiteCrmApiError extends BaseError {
  constructor(message: string, public status?: number, details?: any) {
    super('SuiteCrmApiError', message, details);
  }
}

export class CacheError extends BaseError {
  constructor(message: string, details?: any) {
    super('CacheError', message, details);
  }
}
