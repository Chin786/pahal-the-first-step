import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useEvidenceCapture } from '@/hooks/useEvidenceCapture';
import { useSOSStore } from '@/store/sos.store';
import type { EvidenceItem, UploadStatus } from '@/types/sos.types';

type CaptureMode = 'photo' | 'video' | 'audio';

const UPLOAD_COLOR: Record<UploadStatus, string> = {
  queued:    Colors.text.disabled,
  uploading: Colors.info[400],
  done:      Colors.success[400],
  failed:    Colors.emergency[400],
};

const UPLOAD_ICON: Record<UploadStatus, string> = {
  queued:    '⏳',
  uploading: '☁️',
  done:      '✓',
  failed:    '✕',
};

interface EvidenceRecordingScreenProps {
  onBack: () => void;
}

export default function EvidenceRecordingScreen({ onBack }: EvidenceRecordingScreenProps) {
  const [mode,          setMode]          = useState<CaptureMode>('photo');
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const session = useSOSStore((s) => s.session);
  const evidence = session?.evidence ?? [];

  const {
    isRecordingAudio, capturePhoto, captureVideo,
    startAudio, stopAudio, requestPermissions, error,
  } = useEvidenceCapture();

  useEffect(() => { requestPermissions(); }, []);

  // Recording timer
  useEffect(() => {
    if (isRecordingAudio) {
      timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingTime(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecordingAudio]);

  // Recording pulse
  const recPulse = useSharedValue(1);
  const recStyle = useAnimatedStyle(() => ({ transform: [{ scale: recPulse.value }] }));
  useEffect(() => {
    if (isRecordingAudio) {
      recPulse.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 600 }), withTiming(1, { duration: 600 })),
        -1, false,
      );
    } else {
      recPulse.value = withSpring(1);
    }
  }, [isRecordingAudio]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleCapture = useCallback(async () => {
    if (mode === 'photo') await capturePhoto();
    else if (mode === 'video') await captureVideo();
    else if (mode === 'audio') {
      if (isRecordingAudio) await stopAudio();
      else await startAudio();
    }
  }, [mode, isRecordingAudio, capturePhoto, captureVideo, startAudio, stopAudio]);

  const captureLabel = mode === 'audio'
    ? (isRecordingAudio ? `Stop Recording  ${formatTime(recordingTime)}` : 'Start Recording')
    : mode === 'video' ? 'Record Video (30s)' : 'Take Photo';

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Record Evidence"
        subtitle={`${evidence.length} item${evidence.length !== 1 ? 's' : ''} captured`}
        onBack={onBack}
        variant="emergency"
      />

      <View style={styles.root}>
        {/* Mode selector */}
        <View style={styles.modeBar}>
          {(['photo', 'video', 'audio'] as CaptureMode[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
              onPress={() => setMode(m)}
              accessibilityRole="radio"
              accessibilityState={{ checked: mode === m }}
              accessibilityLabel={`${m} mode`}
            >
              <Text style={styles.modeIcon}>
                {m === 'photo' ? '📷' : m === 'video' ? '🎥' : '🎙️'}
              </Text>
              <Text style={[styles.modeLabel, mode === m && styles.modeLabelActive]}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Viewfinder / capture area */}
        <View style={styles.viewfinder}>
          <View style={styles.vfContent}>
            {isRecordingAudio ? (
              <Animated.View style={[styles.recBadge, recStyle]}>
                <Text style={styles.recBadgeDot}>●</Text>
                <Text style={styles.recBadgeText}>REC  {formatTime(recordingTime)}</Text>
              </Animated.View>
            ) : (
              <Text style={styles.vfIcon}>
                {mode === 'photo' ? '📷' : mode === 'video' ? '🎥' : '🎙️'}
              </Text>
            )}
            <Text style={styles.vfHint}>
              {mode === 'audio' && !isRecordingAudio ? 'Tap to start recording audio' :
               mode === 'photo' ? 'Camera opens on capture' :
               'Camera opens on capture (30s max)'}
            </Text>
          </View>

          {/* Corner reticles */}
          <View style={[styles.reticle, styles.reticleTL]} />
          <View style={[styles.reticle, styles.reticleTR]} />
          <View style={[styles.reticle, styles.reticleBL]} />
          <View style={[styles.reticle, styles.reticleBR]} />
        </View>

        {/* Error */}
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {/* Capture button */}
        <TouchableOpacity
          style={[styles.captureBtn, isRecordingAudio && styles.captureBtnStop]}
          onPress={handleCapture}
          accessibilityRole="button"
          accessibilityLabel={captureLabel}
          testID="evidence-capture-btn"
        >
          <Text style={styles.captureBtnText}>{captureLabel}</Text>
        </TouchableOpacity>

        {/* Evidence grid */}
        {evidence.length > 0 && (
          <>
            <Text style={styles.gridLabel}>Captured Evidence</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.grid}
            >
              {evidence.map((item) => (
                <EvidenceThumb key={item.localId} item={item} />
              ))}
            </ScrollView>
          </>
        )}
      </View>
    </SafeScreen>
  );
}

function EvidenceThumb({ item }: { item: EvidenceItem }) {
  const uploadColor = UPLOAD_COLOR[item.uploadStatus];
  const uploadIcon  = UPLOAD_ICON[item.uploadStatus];

  return (
    <View style={thumb.container}>
      {/* Type icon */}
      <View style={thumb.iconWrap}>
        <Text style={thumb.icon}>
          {item.type === 'photo' ? '🖼️' : item.type === 'video' ? '🎬' : '🎵'}
        </Text>
      </View>

      {/* Upload progress */}
      {item.uploadStatus === 'uploading' && (
        <View style={thumb.progressBar}>
          <View style={[thumb.progressFill, { width: `${item.uploadProgress * 100}%` as `${number}%` }]} />
        </View>
      )}

      {/* Status badge */}
      <View style={[thumb.badge, { backgroundColor: uploadColor + '25' }]}>
        <Text style={[thumb.badgeText, { color: uploadColor }]}>{uploadIcon}</Text>
      </View>

      <Text style={thumb.typeLabel}>{item.type}</Text>
    </View>
  );
}

const { width: SW } = Dimensions.get('window');

const thumb = StyleSheet.create({
  container: {
    width: 90, alignItems: 'center', gap: 4,
    backgroundColor: Colors.surface.base, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.surface.border, padding: 8,
  },
  iconWrap: {
    width: 56, height: 56, borderRadius: Radius.md,
    backgroundColor: Colors.surface.overlay,
    alignItems: 'center', justifyContent: 'center',
  },
  icon:        { fontSize: 28 },
  progressBar: {
    width: '100%', height: 2, backgroundColor: Colors.surface.border,
    borderRadius: 1, overflow: 'hidden',
  },
  progressFill:{ height: '100%', backgroundColor: Colors.info[400] },
  badge: {
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    position: 'absolute', top: 4, right: 4,
  },
  badgeText:  { fontSize: 10, fontWeight: '700' },
  typeLabel:  { ...TextStyle_Presets.labelXS, color: Colors.text.tertiary },
});

const styles = StyleSheet.create({
  root: { flex: 1, padding: SemanticSpacing.screenPadH, gap: 14, paddingBottom: 24 },

  modeBar: {
    flexDirection: 'row', gap: 8,
    backgroundColor: Colors.surface.overlay,
    borderRadius: Radius.xl, padding: 4,
    borderWidth: 1, borderColor: Colors.surface.border,
  },
  modeBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Radius.lg, gap: 3,
  },
  modeBtnActive: { backgroundColor: Colors.emergency[500] },
  modeIcon:       { fontSize: 20 },
  modeLabel:      { ...TextStyle_Presets.labelXS, color: Colors.text.secondary },
  modeLabelActive:{ color: Colors.white },

  viewfinder: {
    flex: 1, backgroundColor: Colors.surface.overlay,
    borderRadius: Radius.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.surface.border,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative', minHeight: 180,
  },
  vfContent: { alignItems: 'center', gap: 10 },
  vfIcon:    { fontSize: 56 },
  vfHint:    { ...TextStyle_Presets.caption, color: Colors.text.tertiary, textAlign: 'center', maxWidth: 200 },

  recBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.emergency[500] + '20',
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.emergency[500],
    paddingVertical: 8, paddingHorizontal: 16,
  },
  recBadgeDot: { color: Colors.emergency[400], fontSize: 16 },
  recBadgeText:{ ...TextStyle_Presets.labelMedium, color: Colors.emergency[300], letterSpacing: 1 },

  // Corner reticles
  reticle: { position: 'absolute', width: 20, height: 20, borderColor: Colors.emergency[500] },
  reticleTL: { top: 10, left: 10,  borderTopWidth: 2, borderLeftWidth: 2,  borderTopLeftRadius: 4 },
  reticleTR: { top: 10, right: 10, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 4 },
  reticleBL: { bottom: 10, left: 10,  borderBottomWidth: 2, borderLeftWidth: 2,  borderBottomLeftRadius: 4 },
  reticleBR: { bottom: 10, right: 10, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 4 },

  errorText: { ...TextStyle_Presets.bodyXS, color: Colors.emergency[400], textAlign: 'center' },

  captureBtn: {
    backgroundColor: Colors.emergency[500],
    borderRadius:    Radius.xl,
    paddingVertical: 16,
    alignItems:      'center',
    ...Shadows.emergencyLg,
  },
  captureBtnStop: { backgroundColor: Colors.warning[700] },
  captureBtnText: { ...TextStyle_Presets.labelLarge, color: Colors.white },

  gridLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },
  grid:       { gap: 8, paddingBottom: 4 },
});
