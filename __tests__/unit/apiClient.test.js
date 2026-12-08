import { api, ApiError, getToken, setTokens, clearTokens } from '../../src/services/api/client';
import SecureStore from 'expo-secure-store';

// Reset state between tests
beforeEach(() => {
  SecureStore.__reset();
  global.fetch = jest.fn();
  jest.clearAllMocks();
});

describe('ApiError', () => {
  test('carries status and code', () => {
    const err = new ApiError(422, 'WRONG_PIN', 'Bad pin', { attemptsLeft: 2 });
    expect(err.status).toBe(422);
    expect(err.code).toBe('WRONG_PIN');
    expect(err.message).toBe('Bad pin');
    expect(err.attemptsLeft).toBe(2);
    expect(err).toBeInstanceOf(Error);
  });
});

describe('token helpers', () => {
  test('setTokens stores and getToken retrieves', async () => {
    await setTokens('tok123', 'ref456');
    expect(await getToken()).toBe('tok123');
  });

  test('clearTokens removes both', async () => {
    await setTokens('tok', 'ref');
    await clearTokens();
    expect(await getToken()).toBeNull();
  });
});

describe('api()', () => {
  test('returns data on 200 success', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: { id: 1, name: 'Test' } }),
    });

    const result = await api('/test', { auth: false });
    expect(result).toEqual({ id: 1, name: 'Test' });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/test'),
      expect.objectContaining({ method: 'GET' }),
    );
  });

  test('throws ApiError with status and code on error response', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({ error: { code: 'WRONG_PIN', message: 'Incorrect PIN' } }),
    });

    await expect(api('/auth/login', { method: 'POST', body: {}, auth: false }))
      .rejects.toThrow(ApiError);

    try {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: async () => ({ error: { code: 'WRONG_PIN', message: 'Incorrect PIN' } }),
      });
      await api('/auth/login', { method: 'POST', body: {}, auth: false });
    } catch (e) {
      expect(e.status).toBe(422);
      expect(e.code).toBe('WRONG_PIN');
    }
  });

  test('handles network failure', async () => {
    global.fetch.mockRejectedValueOnce(new TypeError('Network request failed'));

    await expect(api('/test', { auth: false })).rejects.toThrow('Network request failed');
  });

  test('adds Bearer token when auth is true', async () => {
    await setTokens('my-token', 'my-refresh');

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: {} }),
    });

    await api('/me');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer my-token' }),
      }),
    );
  });

  test('retries once after 401 via token refresh, then succeeds', async () => {
    await setTokens('expired-token', 'valid-refresh');

    // First call returns 401
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: 'UNAUTHORIZED' } }),
    });

    // Refresh call succeeds
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: { token: 'new-token', refreshToken: 'new-refresh' } }),
    });

    // Retry with new token succeeds
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: { profile: 'ok' } }),
    });

    const result = await api('/me');
    expect(result).toEqual({ profile: 'ok' });
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  test('logs out (clears tokens) when refresh fails', async () => {
    await setTokens('expired', 'bad-refresh');

    // First call returns 401
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: 'UNAUTHORIZED' } }),
    });

    // Refresh call fails
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: 'UNAUTHORIZED' } }),
    });

    await expect(api('/me')).rejects.toThrow('Session expired');
    expect(await getToken()).toBeNull();
  });
});
