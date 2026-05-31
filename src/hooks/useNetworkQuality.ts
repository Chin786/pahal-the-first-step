import { useCallback, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useIncidentStore } from '@/store/incident.store';
import type { NetworkQuality } from '@/types/incident.types';

export interface NetworkStatus {
  quality:        NetworkQuality;
  isConnected:    boolean;
  effectiveType?: string;
  downloadMbps?:  number;
  latencyMs?:     number;
}

function classifyNetwork(state: any): NetworkQuality {
  if (!state.isConnected || state.isConnected === false) return 'offline';
  const type    = state.type;
  const details = state.details;
  if (type === 'wifi')     return 'excellent';
  if (type === 'ethernet') return 'excellent';
  if (type === 'cellular') {
    const gen = details?.cellularGeneration ?? '';
    if (gen === '4g' || gen === '5g') return 'good';
    if (gen === '3g')                 return 'poor';
    return 'poor';
  }
  return 'good';
}

export function useNetworkQuality(): NetworkStatus {
  const setNetworkQuality = useIncidentStore((s) => s.setNetworkQuality);
  const [status, setStatus] = useState<NetworkStatus>({
    quality:     'good',
    isConnected: true,
  });

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      const q = classifyNetwork(state);
      setNetworkQuality(q);
      setStatus({
        quality:        q,
        isConnected:    state.isConnected ?? true,
        effectiveType:  (state.details as any)?.cellularGeneration ?? state.type,
      });
    });
    // Fetch initial
    NetInfo.fetch().then((state) => {
      const q = classifyNetwork(state);
      setNetworkQuality(q);
      setStatus({
        quality:     q,
        isConnected: state.isConnected ?? true,
        effectiveType: (state.details as any)?.cellularGeneration ?? state.type,
      });
    });
    return () => unsub();
  }, [setNetworkQuality]);

  return status;
}
