import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { EmergencyService } from '@/api/services/emergency.service';
import { MOCK_EMERGENCIES } from '@/api/mock/mockData';
import { useAuthStore } from '@/store/auth.store';

const STEPS = [
  { key: 'pending',    label: 'SOS Sent',          desc: 'Your SOS has been received',          emoji: '\uD83D\uDEA8' },
  { key: 'active',     label: 'Processing',         desc: 'Emergency is being assessed',         emoji: '\uD83D\uDD04' },
  { key: 'dispatched', label: 'Responder Assigned', desc: 'Help is on the way to your location', emoji: '\uD83D\uDE91' },
  { key: 'resolved',   label: 'Resolved',           desc: 'Emergency has been resolved',         emoji: '\u2705' },
];

const STATUS_ORDER = ['pending', 'active', 'dispatched', 'resolved'];

export default function StatusScreen() {
  const { user } = useAuthStore();
  const [emergency, setEmergency] = useState<any | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    loadLatest();
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  async function loadLatest() {
    try {
      const result = await EmergencyService.getEmergencies();
      const mine = result.data.find((e: any) => e.userId === user?.id) ?? result.data[0];
      setEmergency(mine ?? null);
    } catch {}
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadLatest();
    setRefreshing(false);
  }

  const currentStep = emergency ? STATUS_ORDER.indexOf(emergency.status) : 0;
  const elapsedText = `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;

  if (!emergency) {
    return (
      <View style={styles.emptyRoot}>
        <Text style={styles.emptyEmoji}>{'\uD83D\uDEE1\uFE0F'}</Text>
        <Text style={styles.emptyTitle}>No active emergency</Text>
        <Text style={styles.emptySub}>Trigger SOS from the SOS tab when needed.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary[400]} />}
      testID="status-screen"
    >
      {/* Status header */}
      <View style={[styles.statusCard, emergency.status === 'resolved' && styles.resolvedCard]}>
        <Text style={styles.cardEmoji}>
          {emergency.status === 'resolved' ? '\u2705' : '\uD83D\uDEA8'}
        </Text>
        <View>
          <Text style={styles.cardTitle}>{emergency.type.toUpperCase()} Emergency</Text>
          <Text style={styles.cardSub}>{emergency.location.address}</Text>
          <Text style={styles.cardTime}>Elapsed: {elapsedText}</Text>
        </View>
      </View>

      {/* Stepper */}
      <Text style={styles.sectionLabel}>Status Updates</Text>
      <View style={styles.stepper}>
        {STEPS.map((step, idx) => {
          const done    = idx <= currentStep;
          const current = idx === currentStep;
          return (
            <View key={step.key} style={styles.stepRow}>
              {/* Line */}
              {idx < STEPS.length - 1 && (
                <View style={[styles.stepLine, done && styles.stepLineDone]} />
              )}
              {/* Circle */}
              <View style={[styles.stepCircle, done && styles.stepCircleDone, current && styles.stepCircleCurrent]}>
                <Text style={styles.stepEmoji}>{step.emoji}</Text>
              </View>
              {/* Text */}
              <View style={styles.stepText}>
                <Text style={[styles.stepLabel, !done && styles.stepLabelFuture]}>{step.label}</Text>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Responder info */}
      {emergency.responders?.length > 0 && (
        <View style={styles.responderCard}>
          <Text style={styles.responderTitle}>{'\uD83D\uDE91'} Responder en route</Text>
          {emergency.responders.map((r: any) => (
            <View key={r.id} style={styles.responderRow}>
              <Text style={styles.responderName}>{r.name}</Text>
              <Text style={styles.responderETA}>ETA: {r.eta}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Evidence count */}
      {emergency.evidence?.length > 0 && (
        <View style={styles.evidenceCard}>
          <Text style={styles.evidenceText}>
            {'\uD83D\uDCF7'} {emergency.evidence.length} evidence file{emergency.evidence.length !== 1 ? 's' : ''} shared with responders
          </Text>
        </View>
      )}

      {/* Notification status */}
      <View style={[styles.notifCard, emergency.notificationSent && styles.notifCardSent]}>
        <Text style={styles.notifText}>
          {emergency.notificationSent
            ? '\u2705 Authorities have been notified'
            : '\u23F3 Sending notification to authorities...'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root:        { flex: 1, backgroundColor: Colors.surface.bg },
  scroll:      { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 40 },
  emptyRoot:   { flex: 1, backgroundColor: Colors.surface.bg, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  emptyEmoji:  { fontSize: 56 },
  emptyTitle:  { ...TextStyle_Presets.h3, color: Colors.white },
  emptySub:    { ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary, textAlign: 'center' },

  statusCard:  { flexDirection: 'row', gap: 16, backgroundColor: Colors.state.emergencyBg, borderRadius: Radius.xl,
                 padding: 18, marginBottom: 28, borderWidth: 1, borderColor: Colors.emergency[700], alignItems: 'center' },
  resolvedCard:{ backgroundColor: Colors.state.successBg, borderColor: Colors.success[700] },
  cardEmoji:   { fontSize: 36 },
  cardTitle:   { ...TextStyle_Presets.h5, color: Colors.white },
  cardSub:     { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 2 },
  cardTime:    { ...TextStyle_Presets.labelSmall, color: Colors.warning[400], marginTop: 4 },

  sectionLabel:{ ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 16 },

  stepper:        { marginBottom: 24 },
  stepRow:        { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 8, position: 'relative' },
  stepLine:       { position: 'absolute', left: 18, top: 36, width: 2, height: 40, backgroundColor: Colors.surface.border },
  stepLineDone:   { backgroundColor: Colors.success[600] },
  stepCircle:     { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surface.raised,
                    borderWidth: 2, borderColor: Colors.surface.border, alignItems: 'center', justifyContent: 'center' },
  stepCircleDone: { borderColor: Colors.success[500], backgroundColor: Colors.state.successBg },
  stepCircleCurrent:{ borderColor: Colors.warning[500], backgroundColor: Colors.state.warningBg },
  stepEmoji:      { fontSize: 16 },
  stepText:       { flex: 1, paddingTop: 4, paddingBottom: 20 },
  stepLabel:      { ...TextStyle_Presets.labelMedium, color: Colors.white },
  stepLabelFuture:{ color: Colors.text.disabled },
  stepDesc:       { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 2 },

  responderCard:  { backgroundColor: Colors.state.primaryBg, borderRadius: Radius.lg, padding: 14,
                    marginBottom: 12, borderWidth: 1, borderColor: Colors.primary[700], gap: 8 },
  responderTitle: { ...TextStyle_Presets.labelMedium, color: Colors.primary[300] },
  responderRow:   { flexDirection: 'row', justifyContent: 'space-between' },
  responderName:  { ...TextStyle_Presets.bodySmall, color: Colors.white },
  responderETA:   { ...TextStyle_Presets.labelSmall, color: Colors.success[400] },

  evidenceCard:   { backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 12,
                    marginBottom: 12, borderWidth: 1, borderColor: Colors.surface.border },
  evidenceText:   { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },

  notifCard:      { backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 12,
                    borderWidth: 1, borderColor: Colors.surface.border },
  notifCardSent:  { backgroundColor: Colors.state.successBg, borderColor: Colors.success[700] },
  notifText:      { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },
});
