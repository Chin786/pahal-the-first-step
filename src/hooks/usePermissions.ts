import { useState, useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import { Camera } from 'expo-camera';
import * as Notifications from 'expo-notifications';
import * as MediaLibrary from 'expo-media-library';

export type PermissionType = 'location' | 'camera' | 'notifications' | 'mediaLibrary';

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export function usePermissions() {
  const [statuses, setStatuses] = useState<Record<PermissionType, PermissionStatus>>({
    location: 'undetermined',
    camera: 'undetermined',
    notifications: 'undetermined',
    mediaLibrary: 'undetermined',
  });

  const requestPermission = useCallback(
    async (type: PermissionType): Promise<boolean> => {
      let status: PermissionStatus = 'undetermined';

      try {
        switch (type) {
          case 'location': {
            const { status: s } = await Location.requestForegroundPermissionsAsync();
            status = s === 'granted' ? 'granted' : 'denied';
            break;
          }
          case 'camera': {
            const { status: s } = await Camera.requestCameraPermissionsAsync();
            status = s === 'granted' ? 'granted' : 'denied';
            break;
          }
          case 'notifications': {
            const { status: s } = await Notifications.requestPermissionsAsync();
            status = s === 'granted' ? 'granted' : 'denied';
            break;
          }
          case 'mediaLibrary': {
            const { status: s } = await MediaLibrary.requestPermissionsAsync();
            status = s === 'granted' ? 'granted' : 'denied';
            break;
          }
        }
      } catch {
        status = 'denied';
      }

      setStatuses((prev) => ({ ...prev, [type]: status }));

      if (status === 'denied') {
        Alert.alert(
          'Permission Required',
          `PAHAL needs ${type} permission to function properly. Please enable it in Settings.`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ],
        );
      }

      return status === 'granted';
    },
    [],
  );

  return { statuses, requestPermission };
}
