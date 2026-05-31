import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceListeningState, VoiceState } from '@/types/sos.types';

const TRIGGER_KEYWORDS = ['sos', 'help', 'pahal', 'emergency', 'bachao'];
const BAR_COUNT = 24;

function randomAmplitude(): number[] {
  return Array.from({ length: BAR_COUNT }, () => Math.random() * 0.5 + 0.05);
}

function silentAmplitude(): number[] {
  return Array.from({ length: BAR_COUNT }, () => 0.05);
}

export interface UseVoiceTriggerReturn extends VoiceState {
  startListening:  () => void;
  stopListening:   () => void;
  reset:           () => void;
}

export function useVoiceTrigger(
  onKeywordDetected?: (keyword: string) => void,
): UseVoiceTriggerReturn {
  const [state, setState] = useState<VoiceState>({
    listeningState: 'idle',
    amplitudes:     silentAmplitude(),
  });

  const animFrameRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const detectionRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopListening = useCallback(() => {
    if (animFrameRef.current)  clearInterval(animFrameRef.current);
    if (detectionRef.current)  clearInterval(detectionRef.current);
    animFrameRef.current = null;
    detectionRef.current = null;
    setState((prev) => ({
      ...prev,
      listeningState: 'idle',
      amplitudes:     silentAmplitude(),
    }));
  }, []);

  const startListening = useCallback(() => {
    setState((prev) => ({ ...prev, listeningState: 'listening', amplitudes: silentAmplitude() }));

    // Animate waveform bars
    animFrameRef.current = setInterval(() => {
      setState((prev) => ({
        ...prev,
        amplitudes: prev.listeningState === 'listening' ? randomAmplitude() : silentAmplitude(),
      }));
    }, 120);

    // Simulate keyword detection after random 3-8 seconds (demo mode)
    // In production, replace with expo-speech / speech recognition SDK
    const delay = 3000 + Math.random() * 5000;
    detectionRef.current = setTimeout(() => {
      const keyword = TRIGGER_KEYWORDS[Math.floor(Math.random() * TRIGGER_KEYWORDS.length)];
      setState((prev) => ({
        ...prev,
        listeningState:  'detected',
        detectedKeyword: keyword,
        confidence:      0.87 + Math.random() * 0.12,
        amplitudes:      silentAmplitude(),
      }));
      onKeywordDetected?.(keyword);
      if (animFrameRef.current) clearInterval(animFrameRef.current);
    }, delay) as unknown as ReturnType<typeof setInterval>;
  }, [onKeywordDetected]);

  const reset = useCallback(() => {
    stopListening();
    setState({ listeningState: 'idle', amplitudes: silentAmplitude() });
  }, [stopListening]);

  useEffect(() => () => {
    if (animFrameRef.current)  clearInterval(animFrameRef.current);
    if (detectionRef.current)  clearInterval(detectionRef.current);
  }, []);

  return { ...state, startListening, stopListening, reset };
}
