import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useIncidentStore } from '@/store/incident.store';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { formatBytes } from '@/utils/mediaUpload';
import type { MediaUploadItem, UploadStatus } from '@/types/incident.types';

const { width: SW } = Dimensions.get('window');
const THUMB_SIZE = (SW - SemanticSpacing.screenPadH * 2 - 24) / 3;

const STATUS_META: Record<UploadStatus, { color: string; bg: string; icon: string; label: string }> = {
  idle:        { color: Colors.text.disabled,   bg: Colors.surface.overlay, icon: '·',  label: 'Idle' },
  queued:      { color: Colors.text.secondary,  bg: Colors.surface.overlay, icon: '⏳', label: 'Queued' },
  compressing: { color: Colors.warning[400],    bg: Colors.state.warningBg, icon: '🗜️', label: 'Compressing' },
  uploading:   { color: Colors.info[400],       bg: Colors.state.infoBg,    icon: '☁️', label: 'Uploading' },
  paused:      { color: Colors.warning[400],    bg: Colors.state.warningBg, icon: '⏸️', label: 'Paused' },
  done:        { color: Colors.success[400],    bg: Colors.state.successBg, icon: '✓',  label: 'Uploaded' },
  failed:      { color: Colors.emergency[400],  bg: Colors.state.emergencyBg, icon: '✕', label: 'Failed' },
  cancelled:   { color: Colors.text.disabled,   bg: Colors.surface.overlay, icon: '✕',  label: 'Cancelled' },
};

interface EvidencePreviewScreenProps {
  onBack:       () => void;
  onAddMore:    () => void;
}

export default function EvidencePreviewScreen({ onBack, onAddMore }: EvidencePreviewScreenProps) {
  const draft       = useIncidentStore((s) => s.draft);
  const removeMedia = useIncidentStore((s) => s.removeMedia);
  const { pauseItem, resumeItem, retryItem, cancelItem } = useMediaUpload();
  const [selected,  setSelected] = useState<string | null>(null);

  const media = draft?.media ?? [];

  const totalBytes    = media.reduce((a, m) => a + (m.compressedBytes ?? m.originalBytes), 0);
  const uploadedBytes = media.reduce((a, m) => a + m.bytesUploaded, 0);
  const doneCount     = media.filter((m) => m.status === 'done').length;
  const overallProg   = totalBytes > 0 ? uploadedBytes / totalBytes : 0;

  const handleDelete = useCallback((id: string) => {
    Alert.alert('Remove Evidence', 'Remove this item from the incident report?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: () => {
          cancelItem(id);
          removeMedia(id);
          if (selected === id) setSelected(null);
        },
      },
    ]);
  }, [cancelItem, removeMedia, selected]);

  const selectedItem = selected ? media.find((m) => m.id === selected) : null;

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Evidence"
        subtitle={`${media.length} item${media.length !== 1 ? 's' : ''} · ${doneCount} uploaded`}
        onBack={onBack}
        variant="default"
        actionRight={
          <TouchableOpacity onPress={onAddMore} style={styles.addBtn}
            accessibilityRole="button" accessibilityLabel="Add more media">
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        }
      />

      {/* Overall progress bar */}
      {media.length > 0 && (
        <View style={styles.overallBar}>
          <View style={styles.overallBarBg}>
            <Animated.View style={[styles.overallBarFill, { width: `${overallProg * 100}%` }]} />
          </View>
          <Text style={styles.overallText}>
            {formatBytes(uploadedBytes)} / {formatBytes(totalBytes)}  ·  {doneCount}/{media.length} done
          </Text>
        </View>
      )}

      {/* Empty state */}
      {media.length === 0 && (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyIcon}>📂</Text>
          <Text style={styles.emptyTitle}>No evidence added yet</Text>
          <Text style={styles.emptySubtitle}>Photos, videos and audio recordings help responders assess the situation</Text>
          <TouchableOpacity style={styles.emptyAddBtn} onPress={onAddMore}
            accessibilityRole="button">
            <Text style={styles.emptyAddText}>+ Add Evidence</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Thumbnail grid */}
        <View style={styles.grid}>
          {media.map((item) => (
            <MediaThumb
              key={item.id}
              item={item}
              isSelected={selected === item.id}
              onSelect={() => setSelected(selected === item.id ? null : item.id)}
              onDelete={() => handleDelete(item.id)}
            />
          ))}
        </View>

        {/* Detail panel for selected item */}
        {selectedItem && (
          <MediaDetailPanel
            item={selectedItem}
            onPause={() => pauseItem(selectedItem.id)}
            onResume={() => resumeItem(selectedItem.id)}
            onRetry={() => retryItem(selectedItem.id)}
            onDelete={() => handleDelete(selectedItem.id)}
          />
        )}
      </ScrollView>
    </SafeScreen>
  );
}

function MediaThumb({
  item, isSelected, onSelect, onDelete,
}: { item: MediaUploadItem; isSelected: boolean; onSelect: () => void; onDelete: () => void }) {
  const sm    = STATUS_META[item.status];
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.thumb, { width: THUMB_SIZE, height: THUMB_SIZE }, aStyle, isSelected && styles.thumbSelected]}>
      <TouchableOpacity
        style={styles.thumbInner}
        onPress={onSelect}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 20 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20 }); }}
        accessibilityRole="button"
        accessibilityLabel={`${item.type} ${sm.label}`}
      >
        {/* Type icon */}
        <Text style={styles.thumbEmoji}>
          {item.type === 'photo' ? '🖼️' : item.type === 'video' ? '🎬' : '🎵'}
        </Text>

        {/* Upload progress bar */}
        {(item.status === 'uploading' || item.status === 'compressing') && (
          <View style={styles.thumbProgressBg}>
            <View style={[styles.thumbProgressFill, { width: `${item.progress * 100}%` }]} />
          </View>
        )}

        {/* Status badge */}
        <View style={[styles.thumbBadge, { backgroundColor: sm.bg }]}>
          <Text style={[styles.thumbBadgeIcon, { color: sm.color }]}>{sm.icon}</Text>
        </View>

        {/* Size */}
        <Text style={styles.thumbSize}>
          {formatBytes(item.compressedBytes ?? item.originalBytes)}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function MediaDetailPanel({
  item, onPause, onResume, onRetry, onDelete,
}: {
  item:     MediaUploadItem;
  onPause:  () => void;
  onResume: () => void;
  onRetry:  () => void;
  onDelete: () => void;
}) {
  const sm = STATUS_META[item.status];
  return (
    <View style={styles.detailPanel}>
      <View style={styles.detailHeader}>
        <Text style={styles.detailTitle}>
          {item.type === 'photo' ? '📷 Photo' : item.type === 'video' ? '🎥 Video' : '🎙️ Audio'}
        </Text>
        <View style={[styles.detailStatus, { backgroundColor: sm.bg }]}>
          <Text style={[styles.detailStatusText, { color: sm.color }]}>{sm.icon} {sm.label}</Text>
        </View>
      </View>

      <View style={styles.detailMeta}>
        <MetaRow label="File"     value={item.fileName} />
        <MetaRow label="Original" value={formatBytes(item.originalBytes)} />
        {item.compressedBytes && (
          <MetaRow label="Compressed" value={formatBytes(item.compressedBytes)} />
        )}
        {item.durationSec && (
          <MetaRow label="Duration" value={`${item.durationSec}s`} />
        )}
        {item.width && <MetaRow label="Resolution" value={`${item.width}×${item.height}`} />}
        <MetaRow label="Captured" value={new Date(item.capturedAt).toLocaleTimeString()} />
        {item.retryCount > 0 && <MetaRow label="Retry" value={`${item.retryCount}/${item.maxRetries}`} />}
      </View>

      {/* Progress */}
      {item.status === 'uploading' && (
        <View style={styles.detailProgress}>
          <View style={styles.detailProgressBg}>
            <View style={[styles.detailProgressFill, { width: `${item.progress * 100}%` }]} />
          </View>
          <Text style={styles.detailProgressText}>
            {formatBytes(item.bytesUploaded)} / {formatBytes(item.compressedBytes ?? item.originalBytes)}
            {'  '}({(item.progress * 100).toFixed(0)}%)
          </Text>
        </View>
      )}

      {/* Error */}
      {item.errorMessage && (
        <Text style={styles.detailError}>{item.errorMessage}</Text>
      )}

      {/* Actions */}
      <View style={styles.detailActions}>
        {item.status === 'uploading' && (
          <TouchableOpacity style={styles.detailActionBtn} onPress={onPause}
            accessibilityRole="button" accessibilityLabel="Pause upload">
            <Text style={styles.detailActionIcon}>⏸️</Text>
            <Text style={styles.detailActionLabel}>Pause</Text>
          </TouchableOpacity>
        )}
        {item.status === 'paused' && (
          <TouchableOpacity style={styles.detailActionBtn} onPress={onResume}
            accessibilityRole="button" accessibilityLabel="Resume upload">
            <Text style={styles.detailActionIcon}>▶️</Text>
            <Text style={styles.detailActionLabel}>Resume</Text>
          </TouchableOpacity>
        )}
        {item.status === 'failed' && (
          <TouchableOpacity style={[styles.detailActionBtn, styles.retryBtn]} onPress={onRetry}
            accessibilityRole="button" accessibilityLabel="Retry upload">
            <Text style={styles.detailActionIcon}>🔄</Text>
            <Text style={[styles.detailActionLabel, { color: Colors.info[400] }]}>Retry</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.detailActionBtn, styles.deleteBtn]} onPress={onDelete}
          accessibilityRole="button" accessibilityLabel="Delete evidence">
          <Text style={styles.detailActionIcon}>🗑️</Text>
          <Text style={[styles.detailActionLabel, { color: Colors.emergency[400] }]}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  addBtn:     { padding: 4 },
  addBtnText: { ...TextStyle_Presets.labelSmall, color: Colors.info[400] },

  overallBar: {
    paddingHorizontal: SemanticSpacing.screenPadH,
    paddingVertical: 10, gap: 6,
    backgroundColor: Colors.surface.base,
    borderBottomWidth: 1, borderBottomColor: Colors.surface.border,
  },
  overallBarBg: {
    height: 4, backgroundColor: Colors.surface.border,
    borderRadius: 2, overflow: 'hidden',
  },
  overallBarFill: {
    height: '100%', backgroundColor: Colors.info[400], borderRadius: 2,
  },
  overallText: { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  emptyWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 40, gap: 12,
  },
  emptyIcon:    { fontSize: 56 },
  emptyTitle:   { ...TextStyle_Presets.h5, color: Colors.text.secondary, textAlign: 'center' },
  emptySubtitle:{ ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, textAlign: 'center' },
  emptyAddBtn:  {
    marginTop: 8, backgroundColor: Colors.info[500], borderRadius: Radius.xl,
    paddingVertical: 12, paddingHorizontal: 24,
  },
  emptyAddText: { ...TextStyle_Presets.labelMedium, color: Colors.white },

  scroll: { padding: SemanticSpacing.screenPadH, gap: 16, paddingBottom: 40 },

  grid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: {
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.surface.border, overflow: 'hidden',
  },
  thumbSelected: { borderColor: Colors.info[500], borderWidth: 2 },
  thumbInner:  { flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 8 },
  thumbEmoji:  { fontSize: 32 },
  thumbProgressBg: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
    backgroundColor: Colors.surface.border,
  },
  thumbProgressFill: { height: '100%', backgroundColor: Colors.info[400] },
  thumbBadge: {
    position: 'absolute', top: 4, right: 4,
    borderRadius: Radius.full, width: 20, height: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  thumbBadgeIcon:{ fontSize: 10, fontWeight: '700' },
  thumbSize:     { ...TextStyle_Presets.labelXS, color: Colors.text.disabled, marginTop: 4 },

  detailPanel: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 12, ...Shadows.sm,
  },
  detailHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  detailTitle:      { ...TextStyle_Presets.h5, color: Colors.text.primary },
  detailStatus:     { borderRadius: Radius.full, paddingVertical: 4, paddingHorizontal: 10 },
  detailStatusText: { ...TextStyle_Presets.labelXS },

  detailMeta: { gap: 6 },
  metaRow:    { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel:  { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  metaValue:  { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary, maxWidth: '60%', textAlign: 'right' },

  detailProgress: { gap: 4 },
  detailProgressBg: {
    height: 6, backgroundColor: Colors.surface.border, borderRadius: 3, overflow: 'hidden',
  },
  detailProgressFill: { height: '100%', backgroundColor: Colors.info[400], borderRadius: 3 },
  detailProgressText: { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  detailError: { ...TextStyle_Presets.caption, color: Colors.emergency[400] },

  detailActions: { flexDirection: 'row', gap: 8 },
  detailActionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.lg, borderWidth: 1,
    borderColor: Colors.surface.border, paddingVertical: 10,
  },
  retryBtn:      { borderColor: Colors.info[700] },
  deleteBtn:     { borderColor: Colors.emergency[700] },
  detailActionIcon: { fontSize: 16 },
  detailActionLabel:{ ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
});
