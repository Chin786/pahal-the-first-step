import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking,
} from 'react-native';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { EMERGENCY_STATUS, EMERGENCY_TYPES, EMERGENCY_SEVERITY } from '@/constants/emergency.constants';
import { useSOSStore } from '@/store/sos.store';
import type { EmergencyStatus } from '@/types/emergency.types';

const STATUS_STEPS: EmergencyStatus[] = ['pending', 'dispatched', 'en_route', 'on_site', 'resolved'];

interface EmergencyStatusScreenProps {
  onBack:     () => void;
  onMarkSafe: () => void;
}

export default function EmergencyStatusScreen({ onBack, onMarkSafe }: EmergencyStatusScreenProps) {
  const session   = useSOSStore((s) => s.session);
  const responder = useSOSStore((s) => s.responder);
  const [note, setNote] = useState('');

  if (!session) return null;

  const typeInfo     = EMERGENCY_TYPES[session.type];
  const severityInfo = EMERGENCY_SEVERITY[session.severity];
  const statusInfo   = EMERGENCY_STATUS[session.status];
  const currentStep  = STATUS_STEPS.indexOf(session.status as EmergencyStatus);

  const elapsed = session.startedAt
    ? Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)
    : 0;
  const elapsedStr = elapsed < 60
    ? `${elapsed}s`
    : elapsed < 3600
    ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`
    : `${Math.floor(elapsed / 3600)}h ${Math.floor((elapsed % 3600) / 60)}m`;

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Emergency Status"
        subtitle={session.id ? `#${session.id.slice(0, 8).toUpperCase()}` : undefined}
        onBack={onBack}
        variant="emergency"
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Status banner */}
        <View style={[styles.banner, { backgroundColor: statusInfo.color + '20', borderColor: statusInfo.color }]}>
          <Text style={[styles.bannerStatus, { color: statusInfo.color }]}>{statusInfo.label}</Text>
          <Text style={styles.bannerElapsed}>Active for {elapsedStr}</Text>
        </View>

        {/* Progress stepper */}
        <View style={styles.stepperWrap}>
          {STATUS_STEPS.map((step, i) => {
            const si       = EMERGENCY_STATUS[step];
            const done     = i <= currentStep;
            const current  = i === currentStep;
            const isLast   = i === STATUS_STEPS.length - 1;
            return (
              <View key={step} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View style={[
                    styles.stepDot,
                    done    && { backgroundColor: si.color, borderColor: si.color },
                    current && styles.stepDotCurrent,
                  ]}>
                    {done && !current && <Text style={styles.stepCheck}>✓</Text>}
                    {current && <View style={styles.stepDotInner} />}
                  </View>
                  {!isLast && <View style={[styles.stepLine, done && { backgroundColor: statusInfo.color + '60' }]} />}
                </View>
                <Text style={[
                  styles.stepLabel,
                  done    && { color: Colors.text.primary },
                  current && { color: si.color, fontWeight: '700' },
                ]}>
                  {si.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Incident summary */}
        <View style={styles.summaryCard}>
          <View style={[styles.summaryAccent, { backgroundColor: typeInfo.color }]} />
          <View style={styles.summaryBody}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Type</Text>
              <Text style={styles.summaryVal}>{getTypeEmoji(session.type)} {typeInfo.label}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Severity</Text>
              <View style={[styles.severityChip, { backgroundColor: severityInfo.bgColor }]}>
                <Text style={[styles.severityChipText, { color: severityInfo.color }]}>{severityInfo.label}</Text>
              </View>
            </View>
            {session.address && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Location</Text>
                <Text style={styles.summaryVal} numberOfLines={2}>{session.address}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Evidence</Text>
              <Text style={styles.summaryVal}>{session.evidence.length} item(s)</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Alerts sent</Text>
              <Text style={styles.summaryVal}>{session.contactAlerts.length} contact(s)</Text>
            </View>
          </View>
        </View>

        {/* Responder card */}
        {responder && (
          <View style={styles.responderCard}>
            <Text style={styles.cardTitle}>Assigned Responder</Text>
            <View style={styles.responderRow}>
              <View style={styles.respAvatar}>
                <Text style={styles.respAvatarText}>{responder.name[0]}</Text>
              </View>
              <View style={styles.respInfo}>
                <Text style={styles.respName}>{responder.name}</Text>
                <Text style={styles.respRole}>{responder.role}{responder.unit ? ` · ${responder.unit}` : ''}</Text>
              </View>
              {responder.etaMinutes !== undefined && (
                <View style={styles.respEta}>
                  <Text style={styles.respEtaNum}>{responder.etaMinutes}'</Text>
                  <Text style={styles.respEtaLabel}>ETA</Text>
                </View>
              )}
            </View>
            {responder.phone && (
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => Linking.openURL(`tel:${responder.phone}`)}
                accessibilityLabel={`Call ${responder.name}`}
                accessibilityRole="button"
              >
                <Text style={styles.callBtnText}>📞 Call Responder</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Mark safe */}
        <TouchableOpacity style={styles.safeBtn} onPress={onMarkSafe}
          accessibilityRole="button" accessibilityLabel="Mark myself safe">
          <Text style={styles.safeBtnText}>✅ I'm Safe — End Emergency</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
}

function getTypeEmoji(type: string): string {
  const MAP: Record<string, string> = {
    medical: '🚑', fire: '🔥', flood: '🌊', earthquake: '🌍',
    accident: '🚗', violence: '⚠️', missing_person: '🔍',
    infrastructure: '🏗️', other: '🆘',
  };
  return MAP[type] ?? '🆘';
}

const styles = StyleSheet.create({
  scroll: { padding: SemanticSpacing.screenPadH, gap: 16, paddingBottom: 40 },

  banner: {
    borderRadius: Radius.xl, borderWidth: 1,
    padding: SemanticSpacing.insetMD, gap: 4,
    alignItems: 'center',
  },
  bannerStatus:  { ...TextStyle_Presets.h4, letterSpacing: 0.5 },
  bannerElapsed: { ...TextStyle_Presets.caption, color: Colors.text.secondary },

  stepperWrap: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 0, ...Shadows.sm,
  },
  stepRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  stepLeft:  { alignItems: 'center', width: 20 },
  stepDot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.surface.border,
    backgroundColor: Colors.surface.overlay,
    alignItems: 'center', justifyContent: 'center',
  },
  stepDotCurrent: { borderWidth: 3 },
  stepDotInner:   { width: 8, height: 8, borderRadius: 4, backgroundColor: 'white' },
  stepCheck:      { color: 'white', fontSize: 10, fontWeight: '700' },
  stepLine: {
    width: 2, flex: 1, minHeight: 24,
    backgroundColor: Colors.surface.border, marginVertical: 2,
  },
  stepLabel: { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled, paddingVertical: 1, lineHeight: 20 },

  summaryCard: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    overflow: 'hidden', ...Shadows.sm,
  },
  summaryAccent: { height: 3, width: '100%' },
  summaryBody:   { padding: SemanticSpacing.insetLG, gap: 10 },
  summaryRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryKey:    { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  summaryVal:    { ...TextStyle_Presets.labelSmall, color: Colors.text.primary, flex: 1, textAlign: 'right' },
  severityChip:  { borderRadius: Radius.xs, paddingVertical: 2, paddingHorizontal: 8 },
  severityChipText: { ...TextStyle_Presets.overline },

  cardTitle:       { ...TextStyle_Presets.overline, color: Colors.text.tertiary, marginBottom: 10 },
  responderCard: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 12, ...Shadows.sm,
  },
  responderRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  respAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.info[500], alignItems: 'center', justifyContent: 'center',
  },
  respAvatarText: { ...TextStyle_Presets.h4, color: Colors.white },
  respInfo:       { flex: 1 },
  respName:       { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  respRole:       { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
  respEta:        { alignItems: 'center' },
  respEtaNum:     { ...TextStyle_Presets.numericSmall, color: Colors.info[400] },
  respEtaLabel:   { ...TextStyle_Presets.labelXS, color: Colors.text.disabled },
  callBtn: {
    backgroundColor: Colors.info[500] + '20', borderRadius: Radius.lg,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.info[700],
  },
  callBtnText: { ...TextStyle_Presets.labelMedium, color: Colors.info[400] },

  safeBtn: {
    backgroundColor: Colors.success[500] + '20',
    borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.success[700],
    paddingVertical: 16, alignItems: 'center',
  },
  safeBtnText: { ...TextStyle_Presets.labelLarge, color: Colors.success[400] },
});
