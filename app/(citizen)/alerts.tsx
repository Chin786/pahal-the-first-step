/**
 * PAHAL Citizen — Alerts / Notification Feed
 * Shows real-time alerts, system messages, and emergency broadcasts.
 */
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Switch,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Colors }            from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Spacing, Radius }   from '@/theme/spacing';
import { MockNotificationAPI } from '@/api/mock/mockApi';

// ─── Alert category config ────────────────────────────────────────────────────
const ALERT_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  CRITICAL:  { icon: '🚨', color: '#EF4444', bg: 'rgba(239,68,68,0.10)' },
  EMERGENCY: { icon: '🔴', color: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  DISPATCH:  { icon: '🚑', color: '#3B82F6', bg: 'rgba(59,130,246,0.08)' },
  UPDATE:    { icon: '📢', color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  RESOLVED:  { icon: '✅', color: '#22C55E', bg: 'rgba(34,197,94,0.08)' },
  INFO:      { icon: 'ℹ️', color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)' },
};

function getAlertType(title: string): string {
  const t = title.toUpperCase();
  if (t.includes('CRITICAL'))  return 'CRITICAL';
  if (t.includes('EMERGENCY') || t.includes('SOS')) return 'EMERGENCY';
  if (t.includes('DISPATCH') || t.includes('RESPONDER')) return 'DISPATCH';
  if (t.includes('RESOLVED'))  return 'RESOLVED';
  if (t.includes('UPDATE'))    return 'UPDATE';
  return 'INFO';
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000)     return `${Math.floor(diff / 1_000)}s ago`;
  if (diff < 3_600_000)  return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

// ─── Synthetic local alerts (always shown) ────────────────────────────────────
const LOCAL_ALERTS = [
  {
    id: 'local_001',
    title: '🔴 CRITICAL: Medical Emergency Nearby',
    body:  'A medical emergency has been reported 0.4 km from your location. Volunteers are responding.',
    sentAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    delivered: true,
    isRead: false,
  },
  {
    id: 'local_002',
    title: '📢 UPDATE: Your SOS was received',
    body:  'Your emergency report has been acknowledged by the coordination team.',
    sentAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    delivered: true,
    isRead: false,
  },
  {
    id: 'local_003',
    title: '✅ RESOLVED: Flood alert lifted',
    body:  'The waterlogging warning for Sector 62 has been cleared. Roads are passable.',
    sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    delivered: true,
    isRead: true,
  },
  {
    id: 'local_004',
    title: 'ℹ️ INFO: New emergency zones mapped',
    body:  'PAHAL has added 12 new safe-zone markers in your district.',
    sentAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    delivered: true,
    isRead: true,
  },
];

// ─── Alert Card ───────────────────────────────────────────────────────────────
function AlertCard({ item, onRead }: { item: any; onRead: (id: string) => void }) {
  const type = getAlertType(item.title);
  const cfg  = ALERT_CONFIG[type] ?? ALERT_CONFIG.INFO;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { backgroundColor: cfg.bg, borderLeftColor: cfg.color },
        !item.isRead && styles.cardUnread,
      ]}
      onPress={() => onRead(item.id)}
      activeOpacity={0.8}
      testID={`alert-card-${item.id}`}
    >
      <View style={styles.cardRow}>
        <Text style={styles.cardIcon}>{cfg.icon}</Text>
        <View style={styles.cardBody}>
          <View style={styles.cardTitleRow}>
            <Text style={[styles.cardTitle, { color: cfg.color }]} numberOfLines={1}>
              {item.title.replace(/^[🔴🟡✅📢🚨🚑ℹ️]\s*/u, '')}
            </Text>
            {!item.isRead && <View style={[styles.unreadDot, { backgroundColor: cfg.color }]} />}
          </View>
          <Text style={styles.cardText} numberOfLines={2}>{item.body}</Text>
          <Text style={styles.cardTime}>{timeAgo(item.sentAt)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function AlertsScreen() {
  const [alerts,      setAlerts]      = useState<any[]>([]);
  const [refreshing,  setRefreshing]  = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [loading,     setLoading]     = useState(true);

  const load = useCallback(async () => {
    try {
      const result = await MockNotificationAPI.getNotifications();
      // Merge API notifications with local seed alerts
      const merged = [
        ...LOCAL_ALERTS,
        ...result.data.map((n: any) => ({ ...n, isRead: false })),
      ];
      // Deduplicate and sort by time
      const seen = new Set<string>();
      const unique = merged.filter((a) => {
        if (seen.has(a.id)) return false;
        seen.add(a.id);
        return true;
      });
      unique.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
      setAlerts(unique);
    } catch { /* silent */ }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = () => { setRefreshing(true); load(); };

  const markRead = (id: string) =>
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, isRead: true } : a));

  const markAllRead = () =>
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alerts</Text>
          {unreadCount > 0 && (
            <Text style={styles.subtitle}>{unreadCount} unread notification{unreadCount > 1 ? 's' : ''}</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} testID="mark-all-read">
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Push toggle */}
      <View style={styles.toggleRow}>
        <View>
          <Text style={styles.toggleLabel}>Push Notifications</Text>
          <Text style={styles.toggleSub}>Receive emergency alerts</Text>
        </View>
        <Switch
          value={pushEnabled}
          onValueChange={setPushEnabled}
          trackColor={{ false: Colors.surface.border, true: Colors.primary[600] }}
          thumbColor={Colors.white}
          testID="push-toggle"
        />
      </View>

      {/* Alert list */}
      <FlatList
        data={alerts}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <AlertCard item={item} onRead={markRead} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary[400]}
          />
        }
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={styles.emptyTitle}>No alerts yet</Text>
              <Text style={styles.emptySub}>Emergency broadcasts will appear here</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.surface.bg },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[3],
  },
  title:    { ...TextStyle_Presets.h2, color: Colors.text.primary },
  subtitle: { ...TextStyle_Presets.caption, color: Colors.emergency[400], marginTop: 3 },
  markAll:  { ...TextStyle_Presets.labelSmall, color: Colors.primary[400] },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[4],
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.xl,
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: Colors.surface.border,
  },
  toggleLabel: { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  toggleSub:   { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 2 },

  list: { paddingHorizontal: Spacing[4], paddingBottom: 100 },

  card: {
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[2],
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardUnread: { borderColor: Colors.surface.border },
  cardRow:    { flexDirection: 'row', gap: 12 },
  cardIcon:   { fontSize: 24, marginTop: 2 },
  cardBody:   { flex: 1 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  cardTitle:    { ...TextStyle_Presets.labelMedium, fontWeight: '700', flex: 1 },
  unreadDot:    { width: 8, height: 8, borderRadius: 4 },
  cardText:     { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary, lineHeight: 20, marginBottom: 6 },
  cardTime:     { ...TextStyle_Presets.caption, color: Colors.text.disabled },

  empty:     { paddingTop: 100, alignItems: 'center' },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle:{ ...TextStyle_Presets.h4, color: Colors.text.primary, marginBottom: 8 },
  emptySub:  { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled },
});
