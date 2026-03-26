import { envSchema } from '../../src/config/env.js';

describe('Environment Configuration Validation', () => {
  test('should validate correct environment variables', () => {
    const validEnv = {
      SUITECRM_BASE_URL: 'https://mysuitecrm.local',
      SUITECRM_CLIENT_ID: 'client_id_123',
      SUITECRM_CLIENT_SECRET: 'client_secret_xyz',
      SUITECRM_USERNAME: 'admin',
      SUITECRM_PASSWORD: 'admin_password',
      SUITECRM_TIMEOUT_MS: '5000',
      SUITECRM_CACHE_TTL_MS: '60000',
      LOG_LEVEL: 'debug',
      MCP_TRANSPORT: 'stdio',
      MCP_PORT: '4000'
    };

    const parsed = envSchema.parse(validEnv);
    expect(parsed.SUITECRM_BASE_URL).toBe('https://mysuitecrm.local');
    expect(parsed.SUITECRM_CLIENT_ID).toBe('client_id_123');
    expect(parsed.SUITECRM_TIMEOUT_MS).toBe(5000);
    expect(parsed.LOG_LEVEL).toBe('debug');
    expect(parsed.MCP_PORT).toBe(4000);
  });

  test('should fail on invalid URL', () => {
    const invalidUrlEnv = {
      SUITECRM_BASE_URL: 'not-a-url',
      SUITECRM_CLIENT_ID: 'id',
      SUITECRM_CLIENT_SECRET: 'secret'
    };

    const result = envSchema.safeParse(invalidUrlEnv);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toContain('SUITECRM_BASE_URL');
    }
  });

  test('should fail when required secrets missing', () => {
    const missingSecretEnv = {
      SUITECRM_BASE_URL: 'https://mysuitecrm.local',
      SUITECRM_CLIENT_ID: 'id'
      // missing secret
    };

    const result = envSchema.safeParse(missingSecretEnv);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.path.includes('SUITECRM_CLIENT_SECRET'))).toBe(true);
    }
  });

  test('should apply default values', () => {
    const minimalEnv = {
      SUITECRM_BASE_URL: 'https://mysuitecrm.local',
      SUITECRM_CLIENT_ID: 'id',
      SUITECRM_CLIENT_SECRET: 'secret'
    };

    const result = envSchema.parse(minimalEnv);
    expect(result.LOG_LEVEL).toBe('info');
    expect(result.SUITECRM_TIMEOUT_MS).toBe(30000);
    expect(result.SUITECRM_CACHE_TTL_MS).toBe(3600000);
    expect(result.MCP_TRANSPORT).toBe('stdio');
    expect(result.MCP_PORT).toBe(3000);
  });
});
