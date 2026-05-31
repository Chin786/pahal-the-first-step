import React, { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

import { useNotifications } from '@/hooks/useNotifications';
import { useAuthStore } from '@/store/auth.store';

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const { registerForPushNotifications } = useNotifications();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated, registerForPushNotifications]);

  useEffect(() => {
    // Handle notification taps
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.incidentId) {
        // Navigate to incident detail
        router.push(`/(citizen)/incidents/${data.incidentId}` as never);
      }
    });
    return () => sub.remove();
  }, []);

  return <>{children}</>;
}
