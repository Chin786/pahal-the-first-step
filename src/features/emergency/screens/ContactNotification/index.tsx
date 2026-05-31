import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Linking,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useSOSStore } from '@/store/sos.store';
import type { ContactAlert, AlertStatus } from '@/types/sos.types';

const CHANNEL_ICON: Record<string, string> = {
  sms:      '💬',
  whatsapp: '🟢',
  call:     '📞',
  push:     '🔔',
};

const STATUS_COLOR: Record<AlertStatus, string> = {
  pending:   Colors.warning[400],
  sent:      Colors.info[400],
  delivered: Colors.success[400],
  failed:    Colors.emergency[400],
};

const STATUS_BG: Record<AlertStatus, string> = {
  pending:   Colors.state.warningBg,
  sent:      Colors.state.infoBg,
  delivered: Colors.state.successBg,
  failed:    Colors.state.emergencyBg,
};

interface ContactNotificationScreenProps {
  onBack: () => void;
}

export default function ContactNotificationScreen({ onBack }: ContactNotificationScreenProps) {
  const session          = useSOSStore((s) => s.session);
  const updateAlertStatus = useSOSStore((s) => s.updateAlertStatus);
  const [retrying,       setRetrying] = useState<string | null>(null);

  const alerts = session?.contactAlerts ?? [];

  const handleRetry = useCallback(async (alert: ContactAlert) => {
    setRetrying(alert.id);
    // Simulate retry
    await new Promise((r) => setTimeout(r, 1500));
    updateAlertStatus(alert.id, 'sent', new Date().toISOString());
    setRetrying(null);
  }, [updateAlertStatus]);

  const handleCallContact = useCallback((phone: string) => {
    Linking.openURL(`tel:${phone}`);
  }, []);

  const sentCount     = alerts.filter((a) => a.status === 'delivered' || a.status === 'sent').length;
  const failedCount   = alerts.filter((a) => a.status === 'failed').length;

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Contact Alerts"
        subtitle={alerts.length > 0 ? `${sentCount}/${alerts.length} delivered` : undefined}
        onBack={onBack}
        variant="emergency"
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats row */}
        {alerts.length > 0 && (
          <View style={styles.statsRow}>
            <View style={[styles.statPill, { backgroundColor: Colors.state.successBg }]}>
              <Text style={[styles.statNum, { color: Colors.success[400] }]}>{sentCount}</Text>
              <Text style={styles.statLabel}>Reached</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: Colors.state.warningBg }]}>
              <Text style={[styles.statNum, { color: Colors.warning[400] }]}>
                {alerts.filter((a) => a.status === 'pending').length}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: Colors.state.emergencyBg }]}>
              <Text style={[styles.statNum, { color: Colors.emergency[400] }]}>{failedCount}</Text>
              <Text style={styles.statLabel}>Failed</Text>
            </View>
          </View>
        )}

        {/* Empty state */}
        {alerts.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No contacts alerted yet</Text>
            <Text style={styles.emptySubtitle}>Alerts are sent automatically when SOS is activated</Text>
          </View>
        )}

        {/* Alert list */}
        {alerts.map((alert) => (
          <ContactAlertCard
            key={alert.id}
            alert={alert}
            isRetrying={retrying === alert.id}
            onRetry={handleRetry}
            onCall={handleCallContact}
          />
        ))}

        {/* Message preview */}
        {session && (
          <View style={styles.messagePreview}>
            <Text style={styles.previewLabel}>Alert Message Sent</Text>
            <Text style={styles.previewText}>
              {`🚨 EMERGENCY ALERT\n\nThis is an automated SOS alert from PAHAL.\n\nLocation: ${session.address ?? 'Being acquired...'}\nTime: ${new Date(session.startedAt).toLocaleTimeString()}\nIncident: ${session.type.replace('_', ' ').toUpperCase()}\n\nPlease respond immediately or call emergency services.`}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

interface ContactAlertCardProps {
  alert:      ContactAlert;
  isRetrying: boolean;
  onRetry:    (a: ContactAlert) => void;
  onCall:     (phone: string) => void;
}

function ContactAlertCard({ alert, isRetrying, onRetry, onCall }: ContactAlertCardProps) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.alertCard, aStyle]}>
      {/* Avatar */}
      <View style={styles.alertAvatar}>
        <Text style={styles.alertAvatarText}>{alert.name[0].toUpperCase()}</Text>
      </View>

      {/* Info */}
      <View style={styles.alertInfo}>
        <Text style={styles.alertName}>{alert.name}</Text>
        <Text style={styles.alertPhone}>{alert.phone}</Text>
        <View style={styles.alertMeta}>
          <Text style={styles.channelIcon}>{CHANNEL_ICON[alert.channel]}</Text>
          <Text style={styles.alertChannel}>{alert.channel.toUpperCase()}</Text>
          {alert.sentAt && (
            <Text style={styles.alertTime}>
              · {new Date(alert.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          )}
        </View>
      </View>

      {/* Status + actions */}
      <View style={styles.alertRight}>
        <View style={[styles.statusBadge, { backgroundColor: STATUS_BG[alert.status] }]}>
          <Text style={[styles.statusText, { color: STATUS_COLOR[alert.status] }]}>
            {alert.status.toUpperCase()}
          </Text>
        </View>
        <View style={styles.alertActions}>
          <TouchableOpacity
            style={styles.miniBtn}
            onPress={() => onCall(alert.phone)}
            accessibilityLabel={`Call ${alert.name}`}
            accessibilityRole="button"
          >
            <Text style={styles.miniBtnIcon}>📞</Text>
          </TouchableOpacity>
          {alert.status === 'failed' && (
            <TouchableOpacity
              style={[styles.miniBtn, styles.retryBtn]}
              onPress={() => onRetry(alert)}
              disabled={isRetrying}
              accessibilityLabel={`Retry alert to ${alert.name}`}
              accessibilityRole="button"
            >
              <Text style={styles.miniBtnIcon}>{isRetrying ? '⏳' : '🔄'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SemanticSpacing.screenPadH, gap: 12, paddingBottom: 40 },

  statsRow:  { flexDirection: 'row', gap: 10 },
  statPill: {
    flex: 1, borderRadius: Radius.lg, paddingVertical: 12,
    alignItems: 'center', gap: 2,
  },
  statNum:   { ...TextStyle_Presets.numericSmall },
  statLabel: { ...TextStyle_Presets.labelXS, color: Colors.text.tertiary },

  emptyWrap: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { ...TextStyle_Presets.h5, color: Colors.text.secondary },
  emptySubtitle: { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, textAlign: 'center' },

  alertCard: {
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.xl,
    borderWidth:     1, borderColor: Colors.surface.border,
    padding:         SemanticSpacing.insetMD,
    flexDirection:   'row', alignItems: 'center', gap: 12,
    ...Shadows.sm,
  },
  alertAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.emergency[700],
    alignItems: 'center', justifyContent: 'center',
  },
  alertAvatarText: { ...TextStyle_Presets.labelLarge, color: Colors.white },
  alertInfo:  { flex: 1, gap: 2 },
  alertName:  { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  alertPhone: { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
  alertMeta:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  channelIcon:{ fontSize: 12 },
  alertChannel:{ ...TextStyle_Presets.labelXS, color: Colors.text.secondary },
  alertTime:  { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  alertRight: { alignItems: 'flex-end', gap: 6 },
  statusBadge:{ borderRadius: Radius.xs, paddingVertical: 3, paddingHorizontal: 7 },
  statusText: { ...TextStyle_Presets.overline, letterSpacing: 0.5 },
  alertActions:{ flexDirection: 'row', gap: 4 },
  miniBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.surface.overlay,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surface.border,
  },
  retryBtn: { borderColor: Colors.emergency[700] },
  miniBtnIcon: { fontSize: 14 },

  messagePreview: {
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.xl, borderWidth: 1, borderColor: Colors.surface.border,
    padding:         SemanticSpacing.insetLG, gap: 8, ...Shadows.sm,
  },
  previewLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },
  previewText:  {
    ...TextStyle_Presets.bodyXS, color: Colors.text.secondary,
    fontFamily: 'monospace', lineHeight: 20,
    backgroundColor: Colors.surface.overlay,
    borderRadius: Radius.md, padding: 12,
  },
});
