import { jest } from '@jest/globals';

jest.unstable_mockModule('axios', () => {
  const mockAxios: any = {
    post: jest.fn(),
    get: jest.fn(),
    create: jest.fn().mockReturnThis(),
  };
  mockAxios.isAxiosError = jest.fn((err: any) => err?.isAxiosError === true);
  return { default: mockAxios };
});

const { suiteCrmClient } = await import('../../src/suitecrm/client.js');
const { metadataCache } = await import('../../src/core/cache.js');
const { default: axios } = await import('axios');
const { NotFoundError } = await import('../../src/core/errors.js');

describe('Metadata Integration (Mocked API)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    suiteCrmClient.clearAuth();
    metadataCache.clear();

    // Mock successful auth for all these tests
    (axios.post as jest.Mock<any>).mockResolvedValue({
      data: { access_token: 'test-token', expires_in: 3600 }
    });
  });

  test('getModules returns normalized metadata', async () => {
    (axios.get as jest.Mock<any>).mockResolvedValue({
      data: {
        data: [
          { module_name: 'Accounts', name: 'Accounts', viewable: true }
        ]
      }
    });

    const modules = await suiteCrmClient.getModules();
    expect(modules.length).toBe(1);
    expect(modules[0]?.moduleName).toBe('Accounts');
    expect(modules[0]?.isAvailable).toBe(true);

    // Verify cache hit
    const cachedModules = await suiteCrmClient.getModules();
    // axios.get should only be called once if cache is correctly working
    expect(axios.get).toHaveBeenCalledTimes(1); 
  });

  test('getModuleFields handles known module fields', async () => {
    (axios.get as jest.Mock<any>).mockResolvedValue({
      data: {
        data: {
          field1: { name: 'field1', type: 'varchar', required: true }
        }
      }
    });

    const fields = await suiteCrmClient.getModuleFields('Accounts');
    expect(fields.length).toBe(1);
    expect(fields[0]?.fieldName).toBe('field1');
    expect(fields[0]?.required).toBe(true);
  });

  test('getModuleFields throws NotFoundError for 404', async () => {
    const error404 = new Error('Not found') as any;
    error404.isAxiosError = true;
    error404.response = { status: 404 };

    (axios.get as jest.Mock<any>).mockRejectedValue(error404);

    await expect(suiteCrmClient.getModuleFields('Unknown'))
      .rejects.toThrow(NotFoundError);
  });

  test('getModules handles forceRefresh', async () => {
    (axios.get as jest.Mock<any>).mockResolvedValue({
      data: { data: [{ module_name: 'Accounts' }] }
    });

    await suiteCrmClient.getModules();
    await suiteCrmClient.getModules(); // Returns from cache
    await suiteCrmClient.getModules(true); // Force refresh

    expect(axios.get).toHaveBeenCalledTimes(2);
  });
});
