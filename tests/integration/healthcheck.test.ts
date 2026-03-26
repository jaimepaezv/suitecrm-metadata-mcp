import { jest } from '@jest/globals';

// We need to use unstable_mockModule for ESM hoisting
jest.unstable_mockModule('axios', () => {
  const mockAxios: any = {
    post: jest.fn(),
    get: jest.fn(),
    create: jest.fn().mockReturnThis(), // Return this will make this.client.get/post work if called on same instance
  };
  mockAxios.isAxiosError = jest.fn((err: any) => err?.isAxiosError === true);
  return {
    default: mockAxios,
  };
});

// Import after mocking
const { suiteCrmClient } = await import('../../src/suitecrm/client.js');
const { default: axios } = await import('axios');

describe('SuiteCRM Client Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    suiteCrmClient.clearAuth();
  });

  test('healthcheck should return OK when token request succeeds', async () => {
    (axios.post as jest.Mock<any>).mockResolvedValueOnce({
      data: {
        access_token: 'valid-token',
        expires_in: 3600,
        token_type: 'Bearer'
      }
    });

    const result = await suiteCrmClient.healthcheck();
    expect(result.status).toBe('OK');
    expect(result.latency).toBeDefined();
  });

  test('healthcheck should return FAIL when token request fails', async () => {
    (axios.post as jest.Mock<any>).mockRejectedValueOnce(new Error('Auth failed'));

    const result = await suiteCrmClient.healthcheck();
    expect(result.status).toBe('FAIL');
  });
});
