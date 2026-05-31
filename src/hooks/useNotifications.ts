import { useEffect, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { useNotificationStore } from '@/store/notification.store';
import { NotificationService } from '@/api/services/notification.service';
import { useAuthStore } from '@/store/auth.store';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotifications() {
  const { setPushToken, setPushPermission, addNotification } = useNotificationStore();
  const { isAuthenticated } = useAuthStore();

  const registerForPushNotifications = useCallback(async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        setPushPermission(false);
        return;
      }

      setPushPermission(true);

      const tokenData = await Notifications.getExpoPushTokenAsync();
      const token = tokenData.data;
      setPushToken(token);

      if (isAuthenticated) {
        await NotificationService.registerPushToken(
          token,
          Platform.OS as 'ios' | 'android',
        );
      }
    } catch (err) {
      console.warn('[Notifications] Registration failed:', err);
    }
  }, [isAuthenticated, setPushPermission, setPushToken]);

  useEffect(() => {
    // Handle foreground notifications
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body, data } = notification.request.content;
      addNotification({
        id: notification.request.identifier,
        type: (data?.type as 'emergency' | 'assignment' | 'info' | 'warning' | 'success') ?? 'info',
        title: title ?? 'Notification',
        body: body ?? '',
        isRead: false,
        data: data as Record<string, unknown> | undefined,
        createdAt: new Date().toISOString(),
      });
    });

    return () => subscription.remove();
  }, [addNotification]);

  return { registerForPushNotifications };
}
