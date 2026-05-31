import { useCallback, useEffect, useRef, useState } from 'react';
import { useSOSStore } from '@/store/sos.store';
import type { EmergencyType, EmergencySeverity } from '@/types/emergency.types';
import type { SOSPhase } from '@/types/sos.types';

export interface UseSOSSessionReturn {
  phase:          SOSPhase;
  sessionId:      string | null;
  startSOS:       (type: EmergencyType, severity?: EmergencySeverity) => void;
  confirmSOS:     (description?: string) => void;
  activateSOS:    () => void;
  cancelSOS:      () => void;
  resolveSOS:     () => void;
  isActive:       boolean;
  elapsedSeconds: number;
}

export function useSOSSession(): UseSOSSessionReturn {
  const {
    session, startSession, confirmSession,
    activateSession, cancelSession, resolveSession,
  } = useSOSStore();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const phase     = session?.phase ?? 'idle';
  const isActive  = phase === 'active';

  // Elapsed timer
  useEffect(() => {
    if (isActive && session?.startedAt) {
      timerRef.current = setInterval(() => {
        const diff = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
        setElapsedSeconds(diff);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsedSeconds(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isActive, session?.startedAt]);

  const startSOS = useCallback((type: EmergencyType, severity: EmergencySeverity = 'critical') => {
    startSession(type, severity);
  }, [startSession]);

  const confirmSOS = useCallback((description?: string) => {
    confirmSession(description);
  }, [confirmSession]);

  const activateSOS = useCallback(() => {
    activateSession();
  }, [activateSession]);

  const cancelSOS = useCallback(() => {
    cancelSession();
  }, [cancelSession]);

  const resolveSOS = useCallback(() => {
    resolveSession();
  }, [resolveSession]);

  return {
    phase,
    sessionId:      session?.id ?? null,
    startSOS,
    confirmSOS,
    activateSOS,
    cancelSOS,
    resolveSOS,
    isActive,
    elapsedSeconds,
  };
}
