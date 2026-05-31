/**
 * TC-AUTH — Authentication Flow Tests
 *
 * Tests the complete auth flow:
 * App loads → phone entry → OTP send → OTP verify → role routing
 */
import { MockAuthAPI, MockConfig } from '../../src/api/mock/mockApi';

beforeEach(() => {
  MockConfig.failureRate = 0;
  MockConfig.forcedLatencyMs = 10; // Fast for tests
});

afterEach(() => {
  MockConfig.forcedLatencyMs = null;
});

describe('TC-AUTH: Authentication Flow', () => {

  test('TC-AUTH-01: sendOTP succeeds for registered phone', async () => {
    const result = await MockAuthAPI.sendOTP('+919876543210');
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  test('TC-AUTH-02: sendOTP throws USER_NOT_FOUND for unknown phone', async () => {
    await expect(MockAuthAPI.sendOTP('+919999999999'))
      .rejects.toThrow('USER_NOT_FOUND');
  });

  test('TC-AUTH-03: verifyOTP succeeds with correct code', async () => {
    const result = await MockAuthAPI.verifyOTP('+919876543210', '123456');
    expect(result.data.user).toBeDefined();
    expect(result.data.user.id).toBe('usr_citizen_001');
    expect(result.data.user.role).toBe('citizen');
    expect(result.data.tokens.accessToken).toContain('mock_access');
  });

  test('TC-AUTH-04: verifyOTP throws INVALID_OTP for wrong code', async () => {
    await expect(MockAuthAPI.verifyOTP('+919876543210', '000000'))
      .rejects.toThrow('INVALID_OTP');
  });

  test('TC-AUTH-05: admin OTP (000000) authenticates as admin role', async () => {
    const result = await MockAuthAPI.verifyOTP('+919999000001', '000000');
    expect(result.data.user.role).toBe('admin');
  });

  test('TC-AUTH-06: OTP response includes expiresAt in future', async () => {
    const result = await MockAuthAPI.verifyOTP('+919876543210', '123456');
    expect(result.data.tokens.expiresAt).toBeGreaterThan(Date.now());
  });

  test('TC-AUTH-07: Response latency is within acceptable threshold (< 2000ms)', async () => {
    MockConfig.forcedLatencyMs = null;
    const start = Date.now();
    await MockAuthAPI.sendOTP('+919876543210');
    expect(Date.now() - start).toBeLessThan(2000);
  });

  test('TC-AUTH-08: verifyOTP for volunteer phone returns volunteer role', async () => {
    const result = await MockAuthAPI.verifyOTP('+919876500001', '111111');
    expect(result.data.user.role).toBe('volunteer');
  });
});
