import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useIncidentStore } from '@/store/incident.store';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { compressPhoto, formatBytes } from '@/utils/mediaUpload';

type CaptureMode = 'photo' | 'video' | 'audio';

const { width: SW, height: SH } = Dimensions.get('window');

interface MediaCaptureScreenProps {
  onBack:    () => void;
  onCaptured:(count: number) => void;
}

export default function MediaCaptureScreen({ onBack, onCaptured }: MediaCaptureScreenProps) {
  const [mode,          setMode]          = useState<CaptureMode>('photo');
  const [recTime,       setRecTime]       = useState(0);
  const [capturedCount, setCapturedCount] = useState(0);
  const [statusMsg,     setStatusMsg]     = useState('');
  const timerRef     = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [isRecording, setIsRecording]    = useState(false);

  const addMedia     = useIncidentStore((s) => s.addMedia);
  const { processQueue } = useMediaUpload();

  // Recording pulse
  const recPulse = useSharedValue(1);
  const recStyle = useAnimatedStyle(() => ({ transform: [{ scale: recPulse.value }] }));
  useEffect(() => {
    if (isRecording) {
      recPulse.value = withRepeat(
        withSequence(withTiming(1.2, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1, false,
      );
    } else {
      recPulse.value = withSpring(1);
    }
  }, [isRecording]);

  // Request permissions on mount
  useEffect(() => {
    Promise.all([
      ImagePicker.requestCameraPermissionsAsync(),
      Audio.requestPermissionsAsync(),
    ]);
  }, []);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const queueMedia = useCallback((
    type: CaptureMode,
    uri: string,
    name: string,
    mime: string,
    bytes: number,
    extra?: Partial<any>,
  ) => {
    const draft = useIncidentStore.getState().draft;
    if (!draft) return;
    addMedia({ type, localUri: uri, fileName: name, mimeType: mime, originalBytes: bytes, ...extra });
    setCapturedCount((c) => c + 1);
    setStatusMsg(`${type} added to upload queue`);
    setTimeout(() => setStatusMsg(''), 2000);
    processQueue();
  }, [addMedia, processQueue]);

  const handlePhoto = useCallback(async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
        allowsEditing: false,
        exif: true,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      // Compress before queuing
      setStatusMsg('Compressing photo...');
      const compressed = await compressPhoto(asset.uri);
      queueMedia('photo', compressed.uri, `photo_${Date.now()}.jpg`, 'image/jpeg',
        compressed.bytes, { width: compressed.width, height: compressed.height });
    } catch { setStatusMsg('Failed to capture photo'); }
  }, [queueMedia]);

  const handleVideo = useCallback(async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        videoMaxDuration: 60,
        quality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      queueMedia('video', asset.uri, `video_${Date.now()}.mp4`, 'video/mp4',
        asset.fileSize ?? 0, { durationSec: asset.duration ? Math.round(asset.duration / 1000) : undefined });
    } catch { setStatusMsg('Failed to capture video'); }
  }, [queueMedia]);

  const startAudio = useCallback(async () => {
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      recordingRef.current = recording;
      setIsRecording(true);
      setRecTime(0);
      timerRef.current = setInterval(() => setRecTime((t) => t + 1), 1000);
    } catch { setStatusMsg('Failed to start recording'); }
  }, []);

  const stopAudio = useCallback(async () => {
    if (!recordingRef.current) return;
    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri  = recordingRef.current.getURI();
      const stat = await recordingRef.current.getStatusAsync();
      recordingRef.current = null;
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (uri) {
        const dur = stat.isLoaded ? Math.round((stat as any).durationMillis / 1000) : recTime;
        queueMedia('audio', uri, `audio_${Date.now()}.m4a`, 'audio/m4a',
          dur * 16000, { durationSec: dur });
      }
    } catch { setStatusMsg('Failed to stop recording'); }
  }, [recTime, queueMedia]);

  const handleCapture = useCallback(() => {
    if (mode === 'photo')       handlePhoto();
    else if (mode === 'video')  handleVideo();
    else if (isRecording)       stopAudio();
    else                        startAudio();
  }, [mode, isRecording, handlePhoto, handleVideo, startAudio, stopAudio]);

  const captureLabel =
    mode === 'photo' ? 'Take Photo' :
    mode === 'video' ? 'Record Video (60s max)' :
    isRecording     ? `Stop  ${formatTime(recTime)}` : 'Start Recording';

  return (
    <SafeScreen backgroundColor="#0A0A0A" statusBarStyle="light" edges={['top', 'bottom']}>
      {/* Viewfinder */}
      <View style={styles.viewfinder}>
        {/* Corner reticles */}
        {(['tl','tr','bl','br'] as const).map((pos) => (
          <View key={pos} style={[styles.reticle, styles[`ret_${pos}`]]} />
        ))}

        {/* Mode icon */}
        <View style={styles.vfCenter}>
          {isRecording ? (
            <Animated.View style={[styles.recIndicator, recStyle]}>
              <Text style={styles.recDot}>●</Text>
              <Text style={styles.recTimer}>{formatTime(recTime)}</Text>
            </Animated.View>
          ) : (
            <Text style={styles.vfModeIcon}>
              {mode === 'photo' ? '📷' : mode === 'video' ? '🎥' : '🎙️'}
            </Text>
          )}
        </View>

        {/* Status message */}
        {statusMsg ? (
          <View style={styles.statusBubble}>
            <Text style={styles.statusBubbleText}>{statusMsg}</Text>
          </View>
        ) : null}

        {/* Captured count badge */}
        {capturedCount > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{capturedCount} added</Text>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {/* Mode selector */}
        <View style={styles.modeBar}>
          {(['photo', 'video', 'audio'] as CaptureMode[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
              onPress={() => { if (!isRecording) setMode(m); }}
              accessibilityRole="radio"
              accessibilityState={{ checked: mode === m }}
            >
              <Text style={styles.modeBtnIcon}>
                {m === 'photo' ? '📷' : m === 'video' ? '🎥' : '🎙️'}
              </Text>
              <Text style={[styles.modeBtnLabel, mode === m && { color: Colors.white }]}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main capture button */}
        <View style={styles.captureRow}>
          <TouchableOpacity
            style={styles.dismissBtn}
            onPress={() => { onCaptured(capturedCount); onBack(); }}
            accessibilityRole="button"
            accessibilityLabel="Done, go back"
          >
            <Text style={styles.dismissText}>Done</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.captureBtn,
              (mode === 'audio' && isRecording) && styles.captureBtnStop,
            ]}
            onPress={handleCapture}
            accessibilityRole="button"
            accessibilityLabel={captureLabel}
            testID="capture-btn"
          >
            <View style={styles.captureBtnInner}>
              {mode === 'audio' && isRecording && (
                <View style={styles.stopSquare} />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.galleryBtn}
            onPress={async () => {
              const res = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.All,
                allowsMultipleSelection: true,
                quality: 0.9,
              });
              if (!res.canceled) {
                for (const asset of res.assets) {
                  const isVideo = asset.mimeType?.startsWith('video');
                  queueMedia(
                    isVideo ? 'video' : 'photo',
                    asset.uri,
                    `gallery_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`,
                    asset.mimeType ?? 'image/jpeg',
                    asset.fileSize ?? 0,
                  );
                }
              }
            }}
            accessibilityRole="button"
            accessibilityLabel="Pick from gallery"
          >
            <Text style={styles.galleryIcon}>🖼️</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.captureHint}>{captureLabel}</Text>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  viewfinder: {
    flex: 1, backgroundColor: '#111', position: 'relative',
    alignItems: 'center', justifyContent: 'center',
  },
  vfCenter:    { alignItems: 'center', gap: 12 },
  vfModeIcon:  { fontSize: 72, opacity: 0.4 },

  // Corner reticles
  reticle: { position: 'absolute', width: 28, height: 28, borderColor: Colors.emergency[400] },
  ret_tl:  { top: 20, left: 20,  borderTopWidth: 2, borderLeftWidth: 2,  borderTopLeftRadius: 4 },
  ret_tr:  { top: 20, right: 20, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 4 },
  ret_bl:  { bottom: 20, left: 20,  borderBottomWidth: 2, borderLeftWidth: 2,  borderBottomLeftRadius: 4 },
  ret_br:  { bottom: 20, right: 20, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 4 },

  recIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.emergency[500] + '30',
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.emergency[500],
    paddingVertical: 10, paddingHorizontal: 20,
  },
  recDot:  { color: Colors.emergency[400], fontSize: 18 },
  recTimer:{ ...TextStyle_Presets.numericSmall, color: Colors.emergency[300] },

  statusBubble: {
    position: 'absolute', bottom: 20,
    backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: Radius.full,
    paddingVertical: 6, paddingHorizontal: 16,
  },
  statusBubbleText: { ...TextStyle_Presets.caption, color: 'white' },

  countBadge: {
    position: 'absolute', top: 20, left: 20,
    backgroundColor: Colors.success[500], borderRadius: Radius.full,
    paddingVertical: 4, paddingHorizontal: 10,
  },
  countBadgeText: { ...TextStyle_Presets.labelXS, color: Colors.white },

  controls: {
    backgroundColor: '#111', paddingHorizontal: SemanticSpacing.screenPadH,
    paddingTop: 16, paddingBottom: 32, gap: 16,
  },

  modeBar: {
    flexDirection: 'row', gap: 0,
    backgroundColor: '#222', borderRadius: Radius.xl, overflow: 'hidden',
  },
  modeBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2 },
  modeBtnActive: { backgroundColor: Colors.emergency[700] },
  modeBtnIcon:   { fontSize: 18 },
  modeBtnLabel:  { ...TextStyle_Presets.labelXS, color: Colors.text.tertiary },

  captureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dismissBtn: { width: 64, alignItems: 'center' },
  dismissText:{ ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },

  captureBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.3)',
  },
  captureBtnStop:  { backgroundColor: Colors.emergency[500] },
  captureBtnInner: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.emergency[500],
  },
  stopSquare: {
    width: 24, height: 24, borderRadius: 4,
    backgroundColor: Colors.white, position: 'absolute',
  },

  galleryBtn: { width: 64, alignItems: 'center' },
  galleryIcon:{ fontSize: 32 },

  captureHint: { ...TextStyle_Presets.caption, color: Colors.text.disabled, textAlign: 'center' },
});
