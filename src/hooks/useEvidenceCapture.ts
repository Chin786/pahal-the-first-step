import { useCallback, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { useSOSStore } from '@/store/sos.store';
import type { EvidenceItem, EvidenceType } from '@/types/sos.types';

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export interface UseEvidenceCaptureReturn {
  isRecordingAudio: boolean;
  capturePhoto:     () => Promise<void>;
  captureVideo:     () => Promise<void>;
  startAudio:       () => Promise<void>;
  stopAudio:        () => Promise<void>;
  requestPermissions: () => Promise<boolean>;
  error:            string | null;
}

export function useEvidenceCapture(): UseEvidenceCaptureReturn {
  const { addEvidence, updateEvidenceUpload } = useSOSStore();
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioRecording,   setAudioRecording]   = useState<Audio.Recording | null>(null);
  const [error,            setError]            = useState<string | null>(null);

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      const cam  = await ImagePicker.requestCameraPermissionsAsync();
      const mic  = await Audio.requestPermissionsAsync();
      return cam.granted && mic.granted;
    } catch {
      setError('Permission request failed');
      return false;
    }
  }, []);

  const addAndQueueUpload = useCallback((item: EvidenceItem) => {
    addEvidence(item);
    // Simulate upload progress (replace with real API call)
    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.1 + Math.random() * 0.15;
      if (progress >= 1) {
        clearInterval(interval);
        updateEvidenceUpload(item.localId, 1, 'remote_' + item.localId);
      } else {
        updateEvidenceUpload(item.localId, progress);
      }
    }, 400);
  }, [addEvidence, updateEvidenceUpload]);

  const capturePhoto = useCallback(async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality:    0.85,
        allowsEditing: false,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      const item: EvidenceItem = {
        localId:        uid(),
        type:           'photo',
        localUri:       asset.uri,
        sizeBytes:      asset.fileSize ?? undefined,
        capturedAt:     new Date().toISOString(),
        uploadStatus:   'queued',
        uploadProgress: 0,
      };
      addAndQueueUpload(item);
    } catch (e) {
      setError('Failed to capture photo');
    }
  }, [addAndQueueUpload]);

  const captureVideo = useCallback(async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        videoMaxDuration: 30,
        quality:          ImagePicker.UIImagePickerControllerQualityType.Medium,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      const item: EvidenceItem = {
        localId:        uid(),
        type:           'video',
        localUri:       asset.uri,
        durationSec:    asset.duration ? Math.round(asset.duration / 1000) : undefined,
        sizeBytes:      asset.fileSize ?? undefined,
        capturedAt:     new Date().toISOString(),
        uploadStatus:   'queued',
        uploadProgress: 0,
      };
      addAndQueueUpload(item);
    } catch (e) {
      setError('Failed to capture video');
    }
  }, [addAndQueueUpload]);

  const startAudio = useCallback(async () => {
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      setAudioRecording(recording);
      setIsRecordingAudio(true);
    } catch (e) {
      setError('Failed to start audio recording');
    }
  }, []);

  const stopAudio = useCallback(async () => {
    if (!audioRecording) return;
    try {
      await audioRecording.stopAndUnloadAsync();
      const uri = audioRecording.getURI();
      setAudioRecording(null);
      setIsRecordingAudio(false);
      if (!uri) return;
      const status = await audioRecording.getStatusAsync();
      const item: EvidenceItem = {
        localId:        uid(),
        type:           'audio',
        localUri:       uri,
        durationSec:    status.isLoaded ? Math.round(status.durationMillis! / 1000) : undefined,
        capturedAt:     new Date().toISOString(),
        uploadStatus:   'queued',
        uploadProgress: 0,
      };
      addAndQueueUpload(item);
    } catch (e) {
      setError('Failed to stop audio recording');
    }
  }, [audioRecording, addAndQueueUpload]);

  return { isRecordingAudio, capturePhoto, captureVideo, startAudio, stopAudio, requestPermissions, error };
}
