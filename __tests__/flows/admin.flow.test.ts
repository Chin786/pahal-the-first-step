/**
 * TC-ADM — Admin Flow Tests
 *
 * Tests the admin side of the flow:
 * Admin sees emergencies → filters → dispatches notification → resolves
 */
import {
  MockEmergencyAPI, MockNotificationAPI, MockConfig,
} from '../../src/api/mock/mockApi';

beforeEach(() => {
  MockConfig.failureRate     = 0;
  MockConfig.forcedLatencyMs = 10;
  MockEmergencyAPI.__reset();
});

afterEach(() => {
  MockConfig.forcedLatencyMs = null;
  MockConfig.failureRate     = 0;
});

describe('TC-ADM: Admin Emergency Flow', () => {

  test('TC-ADM-01: admin can retrieve all emergencies', async () => {
    const result = await MockEmergencyAPI.getEmergencies();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThan(0);
  });

  test('TC-ADM-02: admin can filter emergencies by status', async () => {
    const result = await MockEmergencyAPI.getEmergencies({ status: 'resolved' });
    result.data.forEach((e: any) => {
      expect(e.status).toBe('resolved');
    });
  });

  test('TC-ADM-03: admin can retrieve emergency by ID', async () => {
    const list = await MockEmergencyAPI.getEmergencies();
    const id = list.data[0].id;
    const result = await MockEmergencyAPI.getEmergencyById(id);
    expect(result.data.id).toBe(id);
  });

  test('TC-ADM-04: getEmergencyById throws for unknown ID', async () => {
    await expect(MockEmergencyAPI.getEmergencyById('em_fake_id'))
      .rejects.toThrow('EMERGENCY_NOT_FOUND');
  });

  test('TC-ADM-05: admin dispatches notification and it is delivered', async () => {
    const list = await MockEmergencyAPI.getEmergencies();
    const em = list.data[0];
    const notif = await MockNotificationAPI.sendToAdmins(em.id, '\uD83D\uDEA8 Test Alert', 'Test body');
    expect(notif.data.delivered).toBe(true);
    expect(notif.data.emergencyId).toBe(em.id);
  });

  test('TC-ADM-06: broadcast reaches multiple role groups', async () => {
    const result = await MockNotificationAPI.broadcastToAll(
      'System Alert', 'Test broadcast', ['citizen', 'volunteer', 'admin'],
    );
    expect(result.data.sentTo).toContain('citizen');
    expect(result.data.sentTo).toContain('volunteer');
    expect(result.data.sentTo).toContain('admin');
  });

  test('TC-ADM-07: admin can resolve an emergency', async () => {
    const list = await MockEmergencyAPI.getEmergencies();
    const pending = list.data.find((e: any) => e.status === 'pending') ?? list.data[0];
    const result = await MockEmergencyAPI.updateStatus(pending.id, 'resolved');
    expect(result.data.status).toBe('resolved');
  });

  test('TC-ADM-08: admin can assign responder to emergency', async () => {
    const list = await MockEmergencyAPI.getEmergencies();
    const em = list.data[0];
    const result = await MockEmergencyAPI.updateStatus(em.id, 'dispatched', 'usr_volunteer_001');
    expect(result.data.responders.length).toBeGreaterThan(0);
    expect(result.data.responders[0].id).toBe('usr_volunteer_001');
  });

  test('TC-ADM-09: notification log grows with each dispatch', async () => {
    const before = await MockNotificationAPI.getNotifications();
    await MockNotificationAPI.sendToAdmins('em_test', 'Test', 'Body');
    const after = await MockNotificationAPI.getNotifications();
    expect(after.data.length).toBeGreaterThan(before.data.length);
  });

  test('TC-ADM-10: admin feed response time < 1500ms', async () => {
    MockConfig.forcedLatencyMs = null;
    const start = Date.now();
    await MockEmergencyAPI.getEmergencies();
    expect(Date.now() - start).toBeLessThan(1500);
  });
});
