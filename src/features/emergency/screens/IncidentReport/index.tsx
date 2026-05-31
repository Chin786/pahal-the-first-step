import React, { useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Switch, KeyboardAvoidingView, Platform,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useIncidentStore } from '@/store/incident.store';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { useNetworkQuality } from '@/hooks/useNetworkQuality';
import { INCIDENT_CATEGORIES } from '@/types/incident.types';
import type { IncidentCategory } from '@/types/incident.types';
import type { EmergencySeverity } from '@/types/emergency.types';

// ─── Sub-components ───

const SEVERITY_CONFIG: Record<EmergencySeverity, { label: string; color: string; bg: string; emoji: string }> = {
  critical: { label: 'Critical', color: '#E53E3E', bg: '#FED7D7', emoji: '🔴' },
  high:     { label: 'High',     color: '#DD6B20', bg: '#FEEBC8', emoji: '🟠' },
  medium:   { label: 'Medium',   color: '#D69E2E', bg: '#FEFCBF', emoji: '🟡' },
  low:      { label: 'Low',      color: '#38A169', bg: '#C6F6D5', emoji: '🟢' },
};

const CATEGORIES = Object.entries(INCIDENT_CATEGORIES) as [IncidentCategory, typeof INCIDENT_CATEGORIES[IncidentCategory]][];
const SEVERITIES = ['critical', 'high', 'medium', 'low'] as EmergencySeverity[];

interface IncidentReportScreenProps {
  onBack:            () => void;
  onOpenCamera:      () => void;
  onOpenMapTag:      () => void;
  onViewEvidence:    () => void;
  onSubmitSuccess:   () => void;
}

export default function IncidentReportScreen({
  onBack,
  onOpenCamera,
  onOpenMapTag,
  onViewEvidence,
  onSubmitSuccess,
}: IncidentReportScreenProps) {
  const {
    draft, createDraft, updateDraft, discardDraft, submitDraft,
    networkQuality,
  } = useIncidentStore();
  const { processQueue } = useMediaUpload();
  const network = useNetworkQuality();
  const scrollRef = useRef<ScrollView>(null);

  // If no draft, show category selector
  if (!draft) {
    return (
      <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
        <Header title="Report Incident" onBack={onBack} variant="default" />
        <ScrollView contentContainerStyle={styles.catScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.catHeading}>What type of incident?</Text>
          <Text style={styles.catSubheading}>Choose the category that best describes what happened</Text>
          <View style={styles.catGrid}>
            {CATEGORIES.map(([key, info]) => (
              <CategoryCell
                key={key}
                catKey={key}
                info={info}
                onPress={() => createDraft(key)}
              />
            ))}
          </View>
        </ScrollView>
      </SafeScreen>
    );
  }

  const catInfo  = INCIDENT_CATEGORIES[draft.category];
  const mediaCount = draft.media.length;
  const doneCount  = draft.media.filter((m) => m.status === 'done').length;
  const canSubmit  = draft.title.trim().length >= 5 && draft.description.trim().length >= 10;

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    submitDraft();
    processQueue();
    onSubmitSuccess();
  }, [canSubmit, submitDraft, processQueue, onSubmitSuccess]);

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Report Incident"
        subtitle={catInfo.label}
        onBack={() => { discardDraft(); onBack(); }}
        variant="default"
        actionRight={
          <NetworkBadge quality={networkQuality} />
        }
      />

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Category + Severity */}
          <View style={styles.topRow}>
            <TouchableOpacity
              style={[styles.catChip, { borderColor: catInfo.color, backgroundColor: catInfo.color + '15' }]}
              onPress={discardDraft}
              accessibilityLabel={`Change category from ${catInfo.label}`}
            >
              <Text style={styles.catChipEmoji}>{catInfo.emoji}</Text>
              <Text style={[styles.catChipLabel, { color: catInfo.color }]}>{catInfo.label}</Text>
              <Text style={styles.catChipChange}>↺</Text>
            </TouchableOpacity>

            <View style={styles.severityRow}>
              {SEVERITIES.map((sv) => {
                const sc  = SEVERITY_CONFIG[sv];
                const sel = draft.severity === sv;
                return (
                  <TouchableOpacity
                    key={sv}
                    style={[styles.svPill, sel && { backgroundColor: sc.bg, borderColor: sc.color }]}
                    onPress={() => updateDraft({ severity: sv })}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: sel }}
                    accessibilityLabel={sc.label}
                  >
                    <Text style={styles.svEmoji}>{sc.emoji}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Severity label */}
          <View style={[styles.severityBanner, { backgroundColor: SEVERITY_CONFIG[draft.severity].bg }]}>
            <Text style={[styles.severityBannerText, { color: SEVERITY_CONFIG[draft.severity].color }]}>
              {SEVERITY_CONFIG[draft.severity].emoji}  Severity: {SEVERITY_CONFIG[draft.severity].label}
            </Text>
          </View>

          {/* Title */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Incident Title <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="Brief description (e.g. 'Vehicle on fire near bus stand')"
              placeholderTextColor={Colors.text.disabled}
              value={draft.title}
              onChangeText={(t) => updateDraft({ title: t })}
              maxLength={120}
              returnKeyType="next"
              accessibilityLabel="Incident title"
            />
            <Text style={styles.charCount}>{draft.title.length}/120</Text>
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Details <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Describe what happened, number of people affected, immediate dangers..."
              placeholderTextColor={Colors.text.disabled}
              value={draft.description}
              onChangeText={(t) => updateDraft({ description: t })}
              multiline
              numberOfLines={5}
              maxLength={1000}
              textAlignVertical="top"
              returnKeyType="default"
              accessibilityLabel="Incident description"
            />
            <Text style={styles.charCount}>{draft.description.length}/1000</Text>
          </View>

          {/* Location */}
          <TouchableOpacity
            style={[styles.locationBtn, draft.mapTagged && styles.locationBtnTagged]}
            onPress={onOpenMapTag}
            accessibilityLabel={draft.mapTagged ? 'Change map location' : 'Tag location on map'}
            accessibilityRole="button"
          >
            <Text style={styles.locationIcon}>{draft.mapTagged ? '📍' : '🗺️'}</Text>
            <View style={styles.locationText}>
              <Text style={[styles.locationLabel, draft.mapTagged && { color: Colors.info[400] }]}>
                {draft.mapTagged ? 'Location Tagged' : 'Tag Location (Recommended)'}
              </Text>
              {draft.address && (
                <Text style={styles.locationAddr} numberOfLines={1}>{draft.address}</Text>
              )}
              {!draft.mapTagged && (
                <Text style={styles.locationHint}>Helps responders find the incident faster</Text>
              )}
            </View>
            <Text style={styles.locationArrow}>›</Text>
          </TouchableOpacity>

          {/* Media */}
          <View style={styles.mediaSection}>
            <View style={styles.mediaSectionHeader}>
              <Text style={styles.fieldLabel}>Photos & Videos</Text>
              {mediaCount > 0 && (
                <TouchableOpacity onPress={onViewEvidence} accessibilityRole="button" accessibilityLabel="View all evidence">
                  <Text style={styles.viewAllLink}>View all ({mediaCount})</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Offline warning */}
            {networkQuality === 'offline' && mediaCount > 0 && (
              <View style={styles.offlineBanner}>
                <Text style={styles.offlineIcon}>📶</Text>
                <Text style={styles.offlineText}>No connection — media will upload when reconnected</Text>
              </View>
            )}

            {/* Upload strip */}
            {mediaCount > 0 && (
              <MediaUploadStrip
                media={draft.media.slice(-4)}
                onViewAll={onViewEvidence}
              />
            )}

            <TouchableOpacity
              style={styles.addMediaBtn}
              onPress={onOpenCamera}
              accessibilityRole="button"
              accessibilityLabel="Add photo or video"
              testID="add-media-btn"
            >
              <Text style={styles.addMediaIcon}>📷</Text>
              <Text style={styles.addMediaLabel}>Add Photo / Video / Audio</Text>
            </TouchableOpacity>
          </View>

          {/* Anonymous toggle */}
          <View style={styles.anonRow}>
            <View style={styles.anonText}>
              <Text style={styles.anonLabel}>Report Anonymously</Text>
              <Text style={styles.anonSub}>Your identity won't be shared with responders</Text>
            </View>
            <Switch
              value={draft.isAnonymous}
              onValueChange={(v) => updateDraft({ isAnonymous: v })}
              trackColor={{ false: Colors.surface.border, true: Colors.info[500] }}
              thumbColor={Colors.white}
              accessibilityLabel="Report anonymously"
            />
          </View>

          {/* Validation hint */}
          {!canSubmit && (
            <View style={styles.validationHint}>
              <Text style={styles.validationText}>
                {draft.title.trim().length < 5
                  ? '⚠️ Add a title (min 5 characters)'
                  : '⚠️ Add more details (min 10 characters)'}
              </Text>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || draft.status === 'submitting'}
            accessibilityRole="button"
            accessibilityLabel="Submit incident report"
            accessibilityState={{ disabled: !canSubmit }}
            testID="submit-incident-btn"
          >
            <Text style={[styles.submitBtnText, !canSubmit && styles.submitBtnTextDisabled]}>
              {draft.status === 'submitting' ? '⏳ Submitting...' : '📤 Submit Report'}
            </Text>
          </TouchableOpacity>

          {mediaCount > 0 && doneCount < mediaCount && (
            <Text style={styles.uploadNote}>
              {doneCount}/{mediaCount} media items uploaded · Report will be submitted even if uploads are pending
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

// ─── Helper sub-components ───

function CategoryCell({
  catKey, info, onPress,
}: {
  catKey: IncidentCategory;
  info: typeof INCIDENT_CATEGORIES[IncidentCategory];
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.catCell, aStyle]}>
      <TouchableOpacity
        style={[styles.catCellInner, { borderColor: info.color }]}
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 20 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20 }); }}
        accessibilityRole="button"
        accessibilityLabel={`${info.label}: ${info.description}`}
      >
        <Text style={styles.catCellEmoji}>{info.emoji}</Text>
        <Text style={[styles.catCellLabel, { color: info.color }]}>{info.label}</Text>
        <Text style={styles.catCellDesc} numberOfLines={2}>{info.description}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function MediaUploadStrip({ media, onViewAll }: { media: any[]; onViewAll: () => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
      {media.map((item) => (
        <View key={item.id} style={styles.stripThumb}>
          <View style={styles.stripThumbIcon}>
            <Text style={styles.stripThumbEmoji}>
              {item.type === 'photo' ? '🖼️' : item.type === 'video' ? '🎬' : '🎵'}
            </Text>
          </View>
          {/* Progress overlay */}
          {item.status === 'uploading' && (
            <View style={styles.stripProgress}>
              <View style={[styles.stripProgressFill, { width: `${item.progress * 100}%` }]} />
            </View>
          )}
          {/* Status dot */}
          <View style={[styles.stripDot, {
            backgroundColor:
              item.status === 'done'     ? Colors.success[400] :
              item.status === 'failed'   ? Colors.emergency[400] :
              item.status === 'uploading'? Colors.info[400] :
              Colors.text.disabled,
          }]} />
        </View>
      ))}
    </ScrollView>
  );
}

function NetworkBadge({ quality }: { quality: string }) {
  const cfg: Record<string, { color: string; label: string; icon: string }> = {
    excellent: { color: Colors.success[400], label: 'WiFi',    icon: '📶' },
    good:      { color: Colors.success[400], label: '4G',      icon: '📶' },
    poor:      { color: Colors.warning[400], label: '3G',      icon: '📶' },
    offline:   { color: Colors.emergency[400], label: 'Offline', icon: '📵' },
    unknown:   { color: Colors.text.disabled, label: '?', icon: '📶' },
  };
  const c = cfg[quality] ?? cfg.unknown;
  return (
    <View style={[nb.wrap, { borderColor: c.color + '50' }]}>
      <Text style={nb.icon}>{c.icon}</Text>
      <Text style={[nb.label, { color: c.color }]}>{c.label}</Text>
    </View>
  );
}

const nb = StyleSheet.create({
  wrap:  { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: 1, borderRadius: Radius.full, paddingVertical: 3, paddingHorizontal: 8, backgroundColor: Colors.surface.overlay },
  icon:  { fontSize: 10 },
  label: { ...TextStyle_Presets.labelXS },
});

// ─── Styles ───
const styles = StyleSheet.create({
  kav:   { flex: 1 },
  scroll:{ padding: SemanticSpacing.screenPadH, gap: 16, paddingBottom: 48 },

  // Category selector
  catScroll:    { padding: SemanticSpacing.screenPadH, paddingBottom: 40 },
  catHeading:   { ...TextStyle_Presets.h3, color: Colors.text.primary, marginBottom: 4 },
  catSubheading:{ ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, marginBottom: 20 },
  catGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  catCell:      { width: '47%' },
  catCellInner: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1.5, padding: SemanticSpacing.insetMD, gap: 6, ...Shadows.sm,
  },
  catCellEmoji: { fontSize: 32 },
  catCellLabel: { ...TextStyle_Presets.labelMedium },
  catCellDesc:  { ...TextStyle_Presets.bodyXS, color: Colors.text.tertiary },

  // Draft form
  topRow:    { flexDirection: 'row', gap: 10, alignItems: 'center' },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderRadius: Radius.full,
    paddingVertical: 6, paddingHorizontal: 12, flex: 1,
  },
  catChipEmoji:  { fontSize: 16 },
  catChipLabel:  { ...TextStyle_Presets.labelSmall, flex: 1 },
  catChipChange: { color: Colors.text.disabled, fontSize: 14 },

  severityRow: { flexDirection: 'row', gap: 6 },
  svPill: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.surface.border,
    backgroundColor: Colors.surface.overlay,
  },
  svEmoji: { fontSize: 16 },

  severityBanner: {
    borderRadius: Radius.md, paddingVertical: 8, paddingHorizontal: 14,
  },
  severityBannerText: { ...TextStyle_Presets.labelSmall },

  field:       { gap: 6 },
  fieldLabel:  { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  required:    { color: Colors.emergency[400] },
  input: {
    backgroundColor:  Colors.surface.base,
    borderRadius:     Radius.lg,
    borderWidth:      1, borderColor: Colors.surface.border,
    paddingHorizontal: SemanticSpacing.insetMD,
    paddingVertical:   12,
    color:            Colors.text.primary,
    ...TextStyle_Presets.bodySmall,
  },
  inputMulti: { minHeight: 110, paddingTop: 12 },
  charCount:  { ...TextStyle_Presets.caption, color: Colors.text.disabled, textAlign: 'right' },

  locationBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetMD, ...Shadows.xs,
  },
  locationBtnTagged: { borderColor: Colors.info[700], backgroundColor: Colors.state.infoBg },
  locationIcon:  { fontSize: 24 },
  locationText:  { flex: 1, gap: 2 },
  locationLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.primary },
  locationAddr:  { ...TextStyle_Presets.caption, color: Colors.info[400] },
  locationHint:  { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  locationArrow: { color: Colors.text.disabled, fontSize: 20 },

  mediaSection:       { gap: 10 },
  mediaSectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  viewAllLink:        { ...TextStyle_Presets.labelSmall, color: Colors.info[400] },

  offlineBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.state.warningBg, borderRadius: Radius.md,
    padding: SemanticSpacing.insetSM, borderWidth: 1, borderColor: Colors.warning[700],
  },
  offlineIcon: { fontSize: 16 },
  offlineText: { ...TextStyle_Presets.caption, color: Colors.warning[300], flex: 1 },

  strip:      { gap: 8, paddingBottom: 4 },
  stripThumb: {
    width: 72, height: 72, borderRadius: Radius.md,
    backgroundColor: Colors.surface.overlay,
    borderWidth: 1, borderColor: Colors.surface.border,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', position: 'relative',
  },
  stripThumbIcon: { alignItems: 'center', justifyContent: 'center' },
  stripThumbEmoji:{ fontSize: 28 },
  stripProgress: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
    backgroundColor: Colors.surface.border,
  },
  stripProgressFill: { height: '100%', backgroundColor: Colors.info[400] },
  stripDot: {
    position: 'absolute', top: 4, right: 4,
    width: 8, height: 8, borderRadius: 4,
  },

  addMediaBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.xl,
    borderWidth: 1.5, borderColor: Colors.surface.border,
    borderStyle: 'dashed', paddingVertical: 16, paddingHorizontal: 20,
    justifyContent: 'center',
  },
  addMediaIcon:  { fontSize: 22 },
  addMediaLabel: { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },

  anonRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetMD, gap: 12, ...Shadows.xs,
  },
  anonText:  { flex: 1 },
  anonLabel: { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  anonSub:   { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  validationHint: {
    backgroundColor: Colors.state.warningBg, borderRadius: Radius.md,
    padding: SemanticSpacing.insetSM, borderWidth: 1, borderColor: Colors.warning[700],
  },
  validationText: { ...TextStyle_Presets.caption, color: Colors.warning[300] },

  submitBtn: {
    backgroundColor: Colors.emergency[500], borderRadius: Radius.xl,
    paddingVertical: 18, alignItems: 'center', ...Shadows.emergencyLg,
  },
  submitBtnDisabled:     { backgroundColor: Colors.surface.overlay, ...Shadows.none },
  submitBtnText:         { ...TextStyle_Presets.labelLarge, color: Colors.white },
  submitBtnTextDisabled: { color: Colors.text.disabled },

  uploadNote: { ...TextStyle_Presets.caption, color: Colors.text.disabled, textAlign: 'center' },
});
