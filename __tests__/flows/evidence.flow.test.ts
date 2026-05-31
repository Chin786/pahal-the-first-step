/**
 * TC-EV — Evidence Upload Flow Tests
 *
 * Tests the evidence capture and upload flow:
 * Photo/video picked → upload with retry → appears in emergency record
 */
import { MockEmergencyAPI, MockConfig } from '../../src/api/mock/mockApi';

beforeEach(() => {
  MockConfig.failureRate     = 0;
  MockConfig.forcedLatencyMs = 10;
  MockEmergencyAPI.__reset();
});

afterEach(() => {
  MockConfig.forcedLatencyMs = null;
  MockConfig.failureRate     = 0;
});

async function createTestSOS() {
  const r = await MockEmergencyAPI.createSOS({
    userId:      'usr_citizen_001',
    type:        'medical',
    location:    { lat: 28.6, lng: 77.2, address: 'Test Location' },
    description: 'Evidence test SOS',
  });
  return r.data;
}

describe('TC-EV: Evidence Upload Flow', () => {

  test('TC-EV-01: uploadEvidence returns an evidence ID', async () => {
    const sos = await createTestSOS();
    const result = await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://test.jpg' });
    expect(result.data.id).toBeDefined();
    expect(result.data.url).toBe('file://test.jpg');
  });

  test('TC-EV-02: uploaded evidence appears in emergency record', async () => {
    const sos = await createTestSOS();
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://img1.jpg' });
    const list  = await MockEmergencyAPI.getEmergencies();
    const found = list.data.find((e: any) => e.id === sos.id);
    expect(found?.evidence).toHaveLength(1);
    expect(found?.evidence[0].type).toBe('photo');
  });

  test('TC-EV-03: multiple evidence items can be uploaded', async () => {
    const sos = await createTestSOS();
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://img1.jpg' });
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'video', uri: 'file://vid1.mp4' });
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://img2.jpg' });
    const list  = await MockEmergencyAPI.getEmergencies();
    const found = list.data.find((e: any) => e.id === sos.id);
    expect(found?.evidence).toHaveLength(3);
  });

  test('TC-EV-04: uploadEvidence on non-existent emergency throws error', async () => {
    await expect(
      MockEmergencyAPI.uploadEvidence('em_nonexistent', { type: 'photo', uri: 'file://x.jpg' })
    ).rejects.toThrow('EMERGENCY_NOT_FOUND');
  });

  test('TC-EV-05: uploaded evidence has uploadedAt timestamp', async () => {
    const sos = await createTestSOS();
    const result = await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://test.jpg' });
    expect(result.data.uploadedAt).toBeDefined();
    expect(new Date(result.data.uploadedAt).getTime()).toBeGreaterThan(0);
  });

  test('TC-EV-06: upload latency is within acceptable threshold (< 5000ms)', async () => {
    MockConfig.forcedLatencyMs = null;
    const sos = await createTestSOS();
    const start = Date.now();
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'photo', uri: 'file://test.jpg' });
    expect(Date.now() - start).toBeLessThan(5000);
  });

  test('TC-EV-07: video type evidence is stored with correct type', async () => {
    const sos = await createTestSOS();
    await MockEmergencyAPI.uploadEvidence(sos.id, { type: 'video', uri: 'file://clip.mp4' });
    const list  = await MockEmergencyAPI.getEmergencies();
    const found = list.data.find((e: any) => e.id === sos.id);
    expect(found?.evidence[0].type).toBe('video');
  });
});
