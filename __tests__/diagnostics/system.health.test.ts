/**
 * TC-DIAG — System Health & Performance Tests
 */
import {
  MockAuthAPI, MockEmergencyAPI, MockNotificationAPI,
  MockDiagnosticsAPI, MockConfig,
} from '../../src/api/mock/mockApi';

// Use real latency for performance tests
beforeEach(() => {
  MockConfig.failureRate     = 0;
  MockConfig.forcedLatencyMs = null;
  MockEmergencyAPI.__reset();
});

describe('TC-DIAG: System Health & Performance', () => {

  test('TC-DIAG-01: Auth API responds within 2000ms', async () => {
    const start = Date.now();
    await MockAuthAPI.sendOTP('+919876543210');
    expect(Date.now() - start).toBeLessThan(2000);
  }, 5000);

  test('TC-DIAG-02: SOS create responds within 2000ms', async () => {
    const start = Date.now();
    await MockEmergencyAPI.createSOS({
      userId: 'test', type: 'medical',
      location: { lat: 28.6, lng: 77.2, address: 'Test' },
    });
    expect(Date.now() - start).toBeLessThan(2000);
  }, 5000);

  test('TC-DIAG-03: Emergency list responds within 1500ms', async () => {
    const start = Date.now();
    await MockEmergencyAPI.getEmergencies();
    expect(Date.now() - start).toBeLessThan(1500);
  }, 5000);

  test('TC-DIAG-04: Evidence upload responds within 5000ms', async () => {
    const em = await MockEmergencyAPI.createSOS({
      userId: 'test', type: 'fire',
      location: { lat: 28.6, lng: 77.2, address: 'Test' },
    });
    const start = Date.now();
    await MockEmergencyAPI.uploadEvidence(em.data.id, { type: 'photo', uri: 'file://x.jpg' });
    expect(Date.now() - start).toBeLessThan(5000);
  }, 8000);

  test('TC-DIAG-05: Notification API responds within 1000ms', async () => {
    const start = Date.now();
    await MockNotificationAPI.sendToAdmins('em_test', 'Test', 'Body');
    expect(Date.now() - start).toBeLessThan(1000);
  }, 3000);

  test('TC-DIAG-06: Ping / health check responds within 1000ms', async () => {
    const start = Date.now();
    const r = await MockDiagnosticsAPI.ping();
    expect(r.ok).toBe(true);
    expect(Date.now() - start).toBeLessThan(1000);
  }, 3000);

  test('TC-DIAG-07: System under simulated 10% failure rate still recovers', async () => {
    MockConfig.failureRate = 0.1;
    let successes = 0;
    for (let i = 0; i < 10; i++) {
      try {
        await MockEmergencyAPI.getEmergencies();
        successes++;
      } catch {}
    }
    expect(successes).toBeGreaterThanOrEqual(7); // At least 70% success
    MockConfig.failureRate = 0;
  }, 20000);

  test('TC-DIAG-08: Broadcast to all roles returns all target roles', async () => {
    const result = await MockNotificationAPI.broadcastToAll(
      'DIAG Test', 'System test', ['citizen', 'volunteer', 'ngo', 'admin'],
    );
    expect(result.data.sentTo.length).toBe(4);
  });
});
