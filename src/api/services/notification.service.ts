import { MockNotificationAPI } from '@/api/mock/mockApi';

export const NotificationService = {
  sendToAdmins: (emergencyId: string, title: string, body: string) =>
    MockNotificationAPI.sendToAdmins(emergencyId, title, body),

  broadcast: (title: string, body: string, roles: string[]) =>
    MockNotificationAPI.broadcastToAll(title, body, roles),

  getAll: () => MockNotificationAPI.getNotifications(),
};
