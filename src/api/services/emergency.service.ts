import { MockEmergencyAPI } from '@/api/mock/mockApi';
import { MockNotificationAPI } from '@/api/mock/mockApi';

export const EmergencyService = {
  createSOS: async (payload: {
    userId: string;
    type: string;
    location: { lat: number; lng: number; address: string };
    description?: string;
  }) => {
    const result = await MockEmergencyAPI.createSOS(payload);

    // Immediately notify admins
    await MockNotificationAPI.sendToAdmins(
      result.data.id,
      `\uD83D\uDEA8 NEW EMERGENCY: ${payload.type.toUpperCase()}`,
      `${payload.description ?? 'Emergency reported'} — Tap to respond`,
    );

    return result;
  },

  getEmergencies: async (filters?: { status?: string; severity?: string }) => {
    return MockEmergencyAPI.getEmergencies(filters);
  },

  getEmergencyById: async (id: string) => {
    return MockEmergencyAPI.getEmergencyById(id);
  },

  updateStatus: async (id: string, status: string, responderId?: string) => {
    return MockEmergencyAPI.updateStatus(id, status, responderId);
  },

  uploadEvidence: async (emergencyId: string, evidence: { type: string; uri: string }) => {
    return MockEmergencyAPI.uploadEvidence(emergencyId, evidence);
  },
};
