import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';

import { useUIStore } from '@/store/ui.store';

export function useNetworkStatus() {
  const { isNetworkConnected, setNetworkConnected } = useUIStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setNetworkConnected(state.isConnected ?? false);
    });

    return unsubscribe;
  }, [setNetworkConnected]);

  return { isNetworkConnected };
}
