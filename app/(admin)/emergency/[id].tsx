import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { EmergencyService } from '@/api/services/emergency.service';
import { NotificationService } from '@/api/services/notification.service';
import { useAdminStore } from '@/store/admin.store';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';

export default function EmergencyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updateEmergency, logNotification } = useAdminStore();
  const [emergency, setEmergency] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    if (!id) return;
    EmergencyService.getEmergencyById(id)
      .then((r) => setEmergency(r.data))
      .catch(() => setEmergency(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleNotify() {
    if (!emergency) return;
    setActionLoading('notify');
    try {
      const result = await NotificationService.sendToAdmins(
        emergency.id,
        `\uD83D\uDEA8 ${emergency.type.toUpperCase()} — Responder needed`,
        `Location: ${emergency.location.address}`,
      );
      logNotification({ id: result.data.id, title: result.data.title, body: result.data.body, sentAt: result.data.sentAt });
      updateEmergency(emergency.id, { notificationSent: true });
      setEmergency((e: any) => ({ ...e, notificationSent: true }));
    } finally {
      setActionLoading('');
    }
  }

  async function handleStatusChange(status: string) {
    if (!emergency) return;
    setActionLoading(status);
    try {
      await EmergencyService.updateStatus(emergency.id, status);
      updateEmergency(emergency.id, { status });
      setEmergency((e: any) => ({ ...e, status }));
    } finally {
      setActionLoading('');
    }
  }

  if (loading) return <View style={styles.center}><Text style={styles.loadText}>Loading...</Text></View>;
  if (!emergency) return <View style={styles.center}><Text style={styles.loadText}>Emergency not found</Text></View>;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} testID="emergency-detail">
      {/* Back */}
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>{'\u2190'} Back to Feed</Text>
      </TouchableOpacity>

      {/* Emergency header */}
      <View style={[styles.topCard, emergency.severity === 'critical' && styles.topCardCritical]}>
        <Text style={styles.typeLabel}>{emergency.type.toUpperCase()}</Text>
        <Text style={styles.severityBadge}>{emergency.severity.toUpperCase()}</Text>
        <Text style={styles.desc}>{emergency.description}</Text>
        <Text style={styles.addr}>{'\uD83D\uDCCD'} {emergency.location.address}</Text>
        <Text style={styles.time}>{new Date(emergency.createdAt).toLocaleString()}</Text>
      </View>

      {/* Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status: <Text style={styles.statusVal}>{emergency.status}</Text></Text>
        <View style={styles.statusActions}>
          {['active', 'dispatched', 'resolved'].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.statusBtn, emergency.status === s && styles.statusBtnActive]}
              onPress={() => handleStatusChange(s)}
              disabled={!!actionLoading || emergency.status === s}
              testID={`set-status-${s}`}
            >
              <Text style={[styles.statusBtnText, emergency.status === s && styles.statusBtnTextActive]}>
                {actionLoading === s ? '...' : s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Evidence */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Evidence ({emergency.evidence?.length ?? 0})</Text>
        {emergency.evidence?.length === 0 && (
          <Text style={styles.emptyText}>No evidence uploaded yet</Text>
        )}
        {emergency.evidence?.map((ev: any) => (
          <View key={ev.id} style={styles.evidenceRow} testID={`evidence-admin-${ev.id}`}>
            <Text style={styles.evidenceIcon}>{ev.type === 'video' ? '\uD83C\uDFAC' : '\uD83D\uDDBC\uFE0F'}</Text>
            <View>
              <Text style={styles.evidenceType}>{ev.type}</Text>
              <Text style={styles.evidenceTime}>{new Date(ev.uploadedAt).toLocaleTimeString()}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Notification */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        {emergency.notificationSent ? (
          <View style={styles.notifSent}>
            <Text style={styles.notifSentText}>{'\u2705'} Authorities notified</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.notifyBtn}
            onPress={handleNotify}
            disabled={!!actionLoading}
            testID="detail-notify-btn"
          >
            <Text style={styles.notifyBtnText}>
              {actionLoading === 'notify' ? 'Sending...' : '\uD83D\uDD14 Notify Responders'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.surface.bg },
  scroll:  { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 40 },
  center:  { flex: 1, backgroundColor: Colors.surface.bg, alignItems: 'center', justifyContent: 'center' },
  loadText:{ ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary },
  back:    { marginBottom: 20 },
  backText:{ ...TextStyle_Presets.bodyMedium, color: Colors.primary[400] },

  topCard: {
    backgroundColor: Colors.surface.raised, borderRadius: Radius.xl,
    padding: 18, marginBottom: 20, borderWidth: 1, borderColor: Colors.surface.border, gap: 8,
  },
  topCardCritical: { backgroundColor: Colors.state.emergencyBg, borderColor: Colors.emergency[700] },
  typeLabel:   { ...TextStyle_Presets.overline, color: Colors.emergency[400] },
  severityBadge: { ...TextStyle_Presets.h5, color: Colors.white },
  desc:        { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary },
  addr:        { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
  time:        { ...TextStyle_Presets.caption, color: Colors.text.disabled },

  section:      { marginBottom: 20 },
  sectionTitle: { ...TextStyle_Presets.h5, color: Colors.white, marginBottom: 10 },
  statusVal:    { color: Colors.warning[400] },
  statusActions:{ flexDirection: 'row', gap: 8 },
  statusBtn:    { flex: 1, height: 36, borderRadius: Radius.md, borderWidth: 1,
                  borderColor: Colors.surface.border, alignItems: 'center', justifyContent: 'center' },
  statusBtnActive: { backgroundColor: Colors.primary[700], borderColor: Colors.primary[500] },
  statusBtnText:   { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary },
  statusBtnTextActive: { color: Colors.white },

  emptyText:    { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  evidenceRow:  { flexDirection: 'row', gap: 10, alignItems: 'center',
                  backgroundColor: Colors.surface.raised, borderRadius: Radius.md, padding: 10, marginBottom: 8 },
  evidenceIcon: { fontSize: 24 },
  evidenceType: { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  evidenceTime: { ...TextStyle_Presets.caption, color: Colors.text.disabled },

  notifSent:     { backgroundColor: Colors.state.successBg, borderRadius: Radius.lg, padding: 12,
                   borderWidth: 1, borderColor: Colors.success[700] },
  notifSentText: { ...TextStyle_Presets.bodyMedium, color: Colors.success[400] },
  notifyBtn:     { height: 48, backgroundColor: Colors.primary[600], borderRadius: Radius.lg,
                   alignItems: 'center', justifyContent: 'center' },
  notifyBtnText: { ...TextStyle_Presets.buttonMedium, color: Colors.white },
});
