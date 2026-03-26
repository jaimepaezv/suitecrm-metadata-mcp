import { AxiosError } from 'axios';
import { SuiteCrmClient } from '../../src/suitecrm/client.js';
import { SuiteCrmAuth } from '../../src/suitecrm/auth.js';
import { UpstreamTimeoutError, NotFoundError, SuiteCrmApiError } from '../../src/core/errors.js';
import { jest } from '@jest/globals';

// Test the private error handler by exposing it inside the test
describe('Error Mapping', () => {
  let client: SuiteCrmClient;

  beforeEach(() => {
    client = new SuiteCrmClient();
  });

  const getHandler = () => {
    return (client as any).handleError.bind(client);
  };

  test('maps timeout correctly', () => {
    const handler = getHandler();
    const mockAxiosError = new Error('timeout') as AxiosError;
    mockAxiosError.isAxiosError = true;
    mockAxiosError.code = 'ECONNABORTED';

    const result = handler(mockAxiosError, 'testing');
    expect(result).toBeInstanceOf(UpstreamTimeoutError);
    expect(result.message).toContain('Timeout during testing');
  });

  test('maps 404 to NotFoundError', () => {
    const handler = getHandler();
    const mockAxiosError = new Error('not found') as AxiosError;
    mockAxiosError.isAxiosError = true;
    mockAxiosError.response = { status: 404 } as any;

    const result = handler(mockAxiosError, 'testing');
    expect(result).toBeInstanceOf(NotFoundError);
  });

  test('maps generic Axios error to SuiteCrmApiError', () => {
    const handler = getHandler();
    const mockAxiosError = new Error('server error') as AxiosError;
    mockAxiosError.isAxiosError = true;
    mockAxiosError.response = { status: 500, data: 'internal' } as any;

    const result = handler(mockAxiosError, 'testing');
    expect(result).toBeInstanceOf(SuiteCrmApiError);
    expect((result as SuiteCrmApiError).status).toBe(500);
  });

  test('returns non-axios error without touching it', () => {
    const handler = getHandler();
    const plainError = new Error('standard error');

    const result = handler(plainError, 'testing');
    expect(result).toBe(plainError);
  });
});
