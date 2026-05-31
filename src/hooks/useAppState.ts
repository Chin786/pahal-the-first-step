import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export function useAppState(callbacks: {
  onForeground?: () => void;
  onBackground?: () => void;
  onChange?: (status: AppStateStatus) => void;
}) {
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      callbacks.onChange?.(nextState);

      if (prevState.match(/inactive|background/) && nextState === 'active') {
        callbacks.onForeground?.();
      } else if (prevState === 'active' && nextState.match(/inactive|background/)) {
        callbacks.onBackground?.();
      }
    });

    return () => subscription.remove();
  }, []);

  return { appState: appStateRef.current };
}
