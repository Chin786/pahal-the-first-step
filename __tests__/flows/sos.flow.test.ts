/**
 * TC-SOS — SOS Emergency Flow Tests
 *
 * Tests the SOS activation flow:
 * Type select → Hold → SOS created → Admin notified → Status updates
 */
import { MockEmergencyAPI, MockNotificationAPI, MockConfig } from '../../src/api/mock/mockApi';

beforeEach(() => {
  MockConfig.failureRate    = 0;
  MockConfig.forcedLatencyMs = 10;
  MockEmergencyAPI.__reset();
});

afterEach(() => {
  MockConfig.forcedLatencyMs = null;
  MockConfig.failureRate     = 0;
});

const MOCK_PAYLOAD = {
  userId:   'usr_citizen_001',
  type:     'medical',
  location: { lat: 28.6139, lng: 77.209, address: 'Connaught Place, Delhi' },
  description: 'Test SOS — medical emergency',
};

describe('TC-SOS: SOS Emergency Flow', () => {

  test('TC-SOS-01: createSOS returns emergency with id', async () => {
    const result = await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    expect(result.data.id).toBeDefined();
    expect(result.data.type).toBe('medical');
    expect(result.data.status).toBe('pending');
  });

  test('TC-SOS-02: createSOS includes correct location', async () => {
    const result = await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    expect(result.data.location.lat).toBeCloseTo(28.6139, 3);
    expect(result.data.location.address).toContain('Delhi');
  });

  test('TC-SOS-03: createSOS adds to emergency list', async () => {
    await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    const list = await MockEmergencyAPI.getEmergencies();
    const found = list.data.find((e: any) => e.userId === 'usr_citizen_001' && e.type === 'medical');
    expect(found).toBeDefined();
  });

  test('TC-SOS-04: new SOS notification can be sent to admins', async () => {
    const sos = await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    const notif = await MockNotificationAPI.sendToAdmins(
      sos.data.id,
      '\uD83D\uDEA8 NEW EMERGENCY',
      'Medical emergency at Connaught Place',
    );
    expect(notif.data.delivered).toBe(true);
    expect(notif.data.sentTo).toContain('admin');
  });

  test('TC-SOS-05: emergency is marked notificationSent after alert', async () => {
    const sos = await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    await MockNotificationAPI.sendToAdmins(sos.data.id, 'Alert', 'Test');
    const list = await MockEmergencyAPI.getEmergencies();
    const found = list.data.find((e: any) => e.id === sos.data.id);
    expect(found?.notificationSent).toBe(true);
  });

  test('TC-SOS-06: updateStatus transitions from pending to dispatched', async () => {
    const sos = await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    const updated = await MockEmergencyAPI.updateStatus(sos.data.id, 'dispatched', 'usr_volunteer_001');
    expect(updated.data.status).toBe('dispatched');
    expect(updated.data.responders).toHaveLength(1);
  });

  test('TC-SOS-07: updateStatus on non-existent ID throws error', async () => {
    await expect(MockEmergencyAPI.updateStatus('em_nonexistent', 'resolved'))
      .rejects.toThrow('EMERGENCY_NOT_FOUND');
  });

  test('TC-SOS-08: getEmergencies filter by status works', async () => {
    await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    const result = await MockEmergencyAPI.getEmergencies({ status: 'dispatched' });
    result.data.forEach((e: any) => expect(e.status).toBe('dispatched'));
  });

  test('TC-SOS-09: SOS creation latency is under threshold (< 2000ms)', async () => {
    MockConfig.forcedLatencyMs = null;
    const start = Date.now();
    await MockEmergencyAPI.createSOS(MOCK_PAYLOAD);
    expect(Date.now() - start).toBeLessThan(2000);
  });

  test('TC-SOS-10: Emergency list is non-empty by default (seeded data)', async () => {
    const result = await MockEmergencyAPI.getEmergencies();
    expect(result.data.length).toBeGreaterThan(0);
  });
});
