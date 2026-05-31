import { MockAuthAPI } from '@/api/mock/mockApi';
import { useAuthStore } from '@/store/auth.store';

export const AuthService = {
  sendOTP: async (phone: string): Promise<{ latencyMs: number }> => {
    return MockAuthAPI.sendOTP(phone);
  },

  verifyOTP: async (
    phone: string,
    otp: string,
  ): Promise<{ latencyMs: number }> => {
    const { data, latencyMs } = await MockAuthAPI.verifyOTP(phone, otp);
    useAuthStore.getState().login(data.user, data.tokens);
    useAuthStore.getState().initialize();
    return { latencyMs };
  },

  logout: () => {
    useAuthStore.getState().logout();
  },
};
