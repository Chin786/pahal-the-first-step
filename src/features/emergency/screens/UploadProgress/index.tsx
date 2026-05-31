import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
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
import { useIncidentStore } from '@/store/incident.store';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { useNetworkQuality } from '@/hooks/useNetworkQuality';
import { formatBytes, formatUploadSpeed } from '@/utils/mediaUpload';
import type { MediaUploadItem, UploadStatus } from '@/types/incident.types';

const UPLOAD_STATUS_META: Record<UploadStatus, {
  label: string; color: string; bg: string; icon: string;
}> = {
  idle:        { label: 'Idle',         color: Colors.text.disabled,   bg: Colors.surface.overlay, icon: '·'  },
  queued:      { label: 'Queued',       color: Colors.text.secondary,  bg: Colors.surface.overlay, icon: '⏳' },
  compressing: { label: 'Compressing',  color: Colors.warning[400],    bg: Colors.state.warningBg, icon: '🗜️' },
  uploading:   { label: 'Uploading',    color: Colors.info[400],       bg: Colors.state.infoBg,    icon: '☁️' },
  paused:      { label: 'Paused',       color: Colors.warning[400],    bg: Colors.state.warningBg, icon: '⏸️' },
  done:        { label: 'Uploaded',     color: Colors.success[400],    bg: Colors.state.successBg, icon: '✓'  },
  failed:      { label: 'Failed',       color: Colors.emergency[400],  bg: Colors.state.emergencyBg, icon: '✕' },
  cancelled:   { label: 'Cancelled',    color: Colors.text.disabled,   bg: Colors.surface.overlay, icon: '✕'  },
};

const NETWORK_META: Record<string, { icon: string; label: string; color: string; tip: string }> = {
  excellent: { icon: '📶', label: 'Excellent',  color: Colors.success[400],   tip: 'Full-speed upload active' },
  good:      { icon: '📶', label: 'Good (4G)',  color: Colors.success[400],   tip: 'Uploading at normal speed' },
  poor:      { icon: '📶', label: 'Poor (3G)',  color: Colors.warning[400],   tip: 'Reduced chunk size for reliability' },
  offline:   { icon: '📵', label: 'Offline',    color: Colors.emergency[400], tip: 'Uploads queued — will resume when connected' },
  unknown:   { icon: '📶', label: 'Checking...', color: Colors.text.disabled, tip: '' },
};

interface UploadProgressScreenProps {
  onBack: () => void;
}

export default function UploadProgressScreen({ onBack }: UploadProgressScreenProps) {
  const draft    = useIncidentStore((s) => s.draft);
  const getStats = useIncidentStore((s) => s.getQueueStats);
  const { pauseItem, resumeItem, retryItem } = useMediaUpload();
  const network  = useNetworkQuality();

  const stats = getStats();
  const media = draft?.media ?? [];

  // Bytes-per-second calc
  const lastByteRef = useRef(0);
  const bpsRef      = useRef(0);
  useEffect(() => {
    const t = setInterval(() => {
      const cur = stats.uploadedBytes;
      bpsRef.current = (cur - lastByteRef.current);
      lastByteRef.current = cur;
    }, 1000);
    return () => clearInterval(t);
  }, [stats.uploadedBytes]);

  // Animate overall progress bar
  const overallProg  = stats.totalBytes > 0 ? stats.uploadedBytes / stats.totalBytes : 0;
  const barAnim      = useSharedValue(0);
  useEffect(() => {
    barAnim.value = withTiming(overallProg, { duration: 600 });
  }, [overallProg]);
  const barStyle = useAnimatedStyle(() => ({
    width: `${barAnim.value * 100}%` as `${number}%`,
  }));

  // Spinner pulse
  const spinnerScale = useSharedValue(1);
  useEffect(() => {
    if (stats.uploading > 0) {
      spinnerScale.value = withRepeat(
        withSequence(withTiming(1.06, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1, false,
      );
    } else {
      spinnerScale.value = withSpring(1);
    }
  }, [stats.uploading]);
  const spinnerStyle = useAnimatedStyle(() => ({ transform: [{ scale: spinnerScale.value }] }));

  const netMeta = NETWORK_META[network.quality] ?? NETWORK_META.unknown;
  const allDone = stats.total > 0 && stats.done === stats.total;

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header title="Upload Progress" subtitle={`${stats.total} items`} onBack={onBack} variant="default" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Overall stats hero */}
        <Animated.View style={[styles.heroCard, spinnerStyle]}>
          <View style={styles.heroTop}>
            <Text style={styles.heroEmoji}>
              {allDone ? '✅' : stats.uploading > 0 ? '☁️' : network.quality === 'offline' ? '📵' : '⏳'}
            </Text>
            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>
                {allDone ? 'All Uploaded!' : stats.uploading > 0 ? 'Uploading...' : 'Waiting'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {stats.done}/{stats.total} files · {formatBytes(stats.uploadedBytes)} / {formatBytes(stats.totalBytes)}
              </Text>
            </View>
            <Text style={styles.heroPct}>{Math.round(overallProg * 100)}%</Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBg}>
            <Animated.View style={[
              styles.progressFill,
              barStyle,
              { backgroundColor: allDone ? Colors.success[400] : Colors.info[400] },
            ]} />
          </View>
        </Animated.View>

        {/* Network status */}
        <View style={[styles.networkCard, { borderColor: netMeta.color + '50' }]}>
          <Text style={styles.networkIcon}>{netMeta.icon}</Text>
          <View style={styles.networkBody}>
            <Text style={[styles.networkLabel, { color: netMeta.color }]}>{netMeta.label}</Text>
            {netMeta.tip ? <Text style={styles.networkTip}>{netMeta.tip}</Text> : null}
          </View>
          {bpsRef.current > 0 && (
            <Text style={styles.networkSpeed}>{formatUploadSpeed(bpsRef.current)}</Text>
          )}
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Queued',    count: stats.queued,   color: Colors.text.secondary },
            { label: 'Active',    count: stats.uploading,color: Colors.info[400] },
            { label: 'Done',      count: stats.done,     color: Colors.success[400] },
            { label: 'Failed',    count: stats.failed,   color: Colors.emergency[400] },
          ].map((st) => (
            <View key={st.label} style={styles.statCell}>
              <Text style={[styles.statNum, { color: st.color }]}>{st.count}</Text>
              <Text style={styles.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Per-file list */}
        <Text style={styles.sectionLabel}>Files</Text>
        {media.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No media in queue</Text>
          </View>
        )}
        {media.map((item) => (
          <UploadItemRow
            key={item.id}
            item={item}
            onPause={() => pauseItem(item.id)}
            onResume={() => resumeItem(item.id)}
            onRetry={() => retryItem(item.id)}
          />
        ))}

        {/* Tips for poor network */}
        {network.quality === 'poor' || network.quality === 'offline' ? (
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>📡 Poor Connection Tips</Text>
            <Text style={styles.tipItem}>• Move to open area or near window</Text>
            <Text style={styles.tipItem}>• Connect to WiFi if available</Text>
            <Text style={styles.tipItem}>• Uploads are auto-resumed when connection improves</Text>
            <Text style={styles.tipItem}>• Compressed photos upload faster</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

function UploadItemRow({
  item, onPause, onResume, onRetry,
}: {
  item:     MediaUploadItem;
  onPause:  () => void;
  onResume: () => void;
  onRetry:  () => void;
}) {
  const sm = UPLOAD_STATUS_META[item.status];

  // Animated progress bar
  const barAnim = useSharedValue(item.progress);
  useEffect(() => {
    barAnim.value = withTiming(item.progress, { duration: 400 });
  }, [item.progress]);
  const barStyle = useAnimatedStyle(() => ({ width: `${barAnim.value * 100}%` as `${number}%` }));

  const typeEmoji = item.type === 'photo' ? '🖼️' : item.type === 'video' ? '🎬' : '🎵';

  return (
    <View style={row.container}>
      <View style={row.icon}>
        <Text style={row.iconEmoji}>{typeEmoji}</Text>
      </View>

      <View style={row.body}>
        <View style={row.topRow}>
          <Text style={row.fileName} numberOfLines={1}>{item.fileName}</Text>
          <View style={[row.badge, { backgroundColor: sm.bg }]}>
            <Text style={[row.badgeText, { color: sm.color }]}>{sm.icon} {sm.label}</Text>
          </View>
        </View>

        <View style={row.meta}>
          <Text style={row.metaText}>
            {formatBytes(item.compressedBytes ?? item.originalBytes)}
            {item.durationSec ? `  ·  ${item.durationSec}s` : ''}
          </Text>
          {item.status === 'uploading' && (
            <Text style={row.metaText}>
              {formatBytes(item.bytesUploaded)} uploaded
            </Text>
          )}
          {item.retryCount > 0 && (
            <Text style={[row.metaText, { color: Colors.warning[400] }]}>
              Retry {item.retryCount}/{item.maxRetries}
            </Text>
          )}
        </View>

        {/* Progress bar */}
        {(item.status === 'uploading' || item.status === 'compressing') && (
          <View style={row.progressBg}>
            <Animated.View style={[row.progressFill, barStyle]} />
          </View>
        )}

        {/* Chunk info */}
        {item.status === 'uploading' && item.totalChunks > 1 && (
          <Text style={row.chunkText}>
            Chunk {item.uploadedChunks}/{item.totalChunks}
          </Text>
        )}

        {/* Error */}
        {item.errorMessage && (
          <Text style={row.errorText}>{item.errorMessage}</Text>
        )}
      </View>

      {/* Action button */}
      <View style={row.action}>
        {item.status === 'uploading' && (
          <TouchableOpacity style={row.actionBtn} onPress={onPause}
            accessibilityRole="button" accessibilityLabel="Pause">
            <Text style={row.actionIcon}>⏸️</Text>
          </TouchableOpacity>
        )}
        {item.status === 'paused' && (
          <TouchableOpacity style={row.actionBtn} onPress={onResume}
            accessibilityRole="button" accessibilityLabel="Resume">
            <Text style={row.actionIcon}>▶️</Text>
          </TouchableOpacity>
        )}
        {item.status === 'failed' && (
          <TouchableOpacity style={[row.actionBtn, row.retryBtn]} onPress={onRetry}
            accessibilityRole="button" accessibilityLabel="Retry upload">
            <Text style={row.actionIcon}>🔄</Text>
          </TouchableOpacity>
        )}
        {item.status === 'done' && (
          <Text style={row.doneCheck}>✓</Text>
        )}
      </View>
    </View>
  );
}

const row = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetMD, ...Shadows.xs,
  },
  icon: {
    width: 44, height: 44, borderRadius: Radius.md,
    backgroundColor: Colors.surface.overlay,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  iconEmoji: { fontSize: 22 },
  body:      { flex: 1, gap: 4 },
  topRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  fileName:  { ...TextStyle_Presets.labelSmall, color: Colors.text.primary, flex: 1 },
  badge:     { borderRadius: Radius.full, paddingVertical: 3, paddingHorizontal: 8, flexShrink: 0 },
  badgeText: { ...TextStyle_Presets.overline },
  meta:      { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  metaText:  { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  progressBg:{ height: 3, backgroundColor: Colors.surface.border, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.info[400], borderRadius: 2 },
  chunkText: { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  errorText: { ...TextStyle_Presets.caption, color: Colors.emergency[400] },
  action:    { justifyContent: 'center', paddingTop: 2 },
  actionBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.surface.overlay, borderWidth: 1, borderColor: Colors.surface.border,
    alignItems: 'center', justifyContent: 'center',
  },
  retryBtn:  { borderColor: Colors.info[700] },
  actionIcon:{ fontSize: 14 },
  doneCheck: { color: Colors.success[400], fontSize: 20, fontWeight: '700' },
});

const styles = StyleSheet.create({
  scroll: { padding: SemanticSpacing.screenPadH, gap: 14, paddingBottom: 40 },

  heroCard: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 12, ...Shadows.sm,
  },
  heroTop:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroEmoji:   { fontSize: 36 },
  heroInfo:    { flex: 1 },
  heroTitle:   { ...TextStyle_Presets.h5, color: Colors.text.primary },
  heroSubtitle:{ ...TextStyle_Presets.caption, color: Colors.text.secondary },
  heroPct:     { ...TextStyle_Presets.numericMedium, color: Colors.text.primary },

  progressBg: {
    height: 8, backgroundColor: Colors.surface.border,
    borderRadius: 4, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },

  networkCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, padding: SemanticSpacing.insetMD, ...Shadows.xs,
  },
  networkIcon:  { fontSize: 22 },
  networkBody:  { flex: 1 },
  networkLabel: { ...TextStyle_Presets.labelSmall },
  networkTip:   { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  networkSpeed: { ...TextStyle_Presets.numericSmall, color: Colors.info[400] },

  statsGrid: { flexDirection: 'row', gap: 10 },
  statCell: {
    flex: 1, backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    paddingVertical: 14, alignItems: 'center', gap: 4, ...Shadows.xs,
  },
  statNum:   { ...TextStyle_Presets.h4 },
  statLabel: { ...TextStyle_Presets.labelXS, color: Colors.text.tertiary },

  sectionLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },

  emptyWrap: { alignItems: 'center', paddingVertical: 24 },
  emptyText: { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled },

  tipsCard: {
    backgroundColor: Colors.state.warningBg, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.warning[700],
    padding: SemanticSpacing.insetLG, gap: 8,
  },
  tipsTitle: { ...TextStyle_Presets.labelMedium, color: Colors.warning[300] },
  tipItem:   { ...TextStyle_Presets.bodySmall, color: Colors.warning[400] },
});
