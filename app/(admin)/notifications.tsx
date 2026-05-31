import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { NotificationService } from '@/api/services/notification.service';
import { useAdminStore } from '@/store/admin.store';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';

export default function NotificationsScreen() {
  const { notificationLog } = useAdminStore();
  const [serverNotifs, setServerNotifs] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);

  async function load() {
    try {
      const result = await NotificationService.getAll();
      setServerNotifs(result.data);
    } catch {}
  }

  useEffect(() => { load(); }, []);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function handleBroadcast(roles: string[], title: string, body: string) {
    setBroadcasting(true);
    try {
      const result = await NotificationService.broadcast(title, body, roles);
      useAdminStore.getState().logNotification({
        id: result.data.id, title, body, sentAt: result.data.sentAt,
      });
      await load();
    } finally {
      setBroadcasting(false);
    }
  }

  const allNotifs = [...notificationLog, ...serverNotifs.filter(
    (s) => !notificationLog.some((l) => l.id === s.id)
  )].sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary[400]} />}
      testID="notifications-screen"
    >
      <Text style={styles.pageTitle}>{'\uD83D\uDD14'} Notifications</Text>

      {/* Quick broadcast buttons */}
      <Text style={styles.sectionLabel}>Broadcast Alert</Text>
      <View style={styles.broadcastGrid}>
        {[
          { label: 'All Volunteers',      roles: ['volunteer'],          emoji: '\uD83E\uDD1D', color: Colors.success[600]   },
          { label: 'All Citizens',        roles: ['citizen'],            emoji: '\uD83D\uDC64', color: Colors.primary[600]   },
          { label: 'NGOs',                roles: ['ngo'],                emoji: '\uD83C\uDFE2', color: Colors.warning[600]   },
          { label: 'Everyone',            roles: ['citizen','volunteer','ngo','admin'], emoji: '\uD83D\uDCE2', color: Colors.emergency[600]  },
        ].map((b) => (
          <TouchableOpacity
            key={b.label}
            style={[styles.broadcastBtn, { backgroundColor: b.color + '22', borderColor: b.color }]}
            onPress={() => handleBroadcast(b.roles, '\uD83D\uDEA8 Emergency Alert', `Broadcast to ${b.label}`)}
            disabled={broadcasting}
            testID={`broadcast-${b.label}`}
          >
            <Text style={styles.broadcastEmoji}>{b.emoji}</Text>
            <Text style={[styles.broadcastLabel, { color: b.color }]}>{b.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Log */}
      <Text style={styles.sectionLabel}>Sent Log ({allNotifs.length})</Text>
      {allNotifs.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>{'\uD83D\uDCED'}</Text>
          <Text style={styles.emptyText}>No notifications sent yet</Text>
        </View>
      )}
      {allNotifs.map((n) => (
        <View key={n.id} style={styles.notifCard} testID={`notif-${n.id}`}>
          <Text style={styles.notifTitle}>{n.title}</Text>
          <Text style={styles.notifBody}>{n.body}</Text>
          <Text style={styles.notifTime}>{new Date(n.sentAt).toLocaleTimeString()}</Text>
          <View style={styles.deliveredBadge}>
            <Text style={styles.deliveredText}>{'\u2705'} Delivered</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root:      { flex: 1, backgroundColor: Colors.surface.bg },
  scroll:    { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 40 },
  pageTitle: { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 24 },
  sectionLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 12, marginTop: 8 },

  broadcastGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  broadcastBtn:  { width: '47%', alignItems: 'center', gap: 6, borderRadius: Radius.lg,
                   paddingVertical: 14, borderWidth: 1.5 },
  broadcastEmoji:{ fontSize: 26 },
  broadcastLabel:{ ...TextStyle_Presets.labelSmall, textAlign: 'center' },

  empty:     { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyEmoji:{ fontSize: 40 },
  emptyText: { ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary },

  notifCard: { backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 14,
               marginBottom: 10, borderWidth: 1, borderColor: Colors.surface.border, gap: 4 },
  notifTitle:{ ...TextStyle_Presets.labelMedium, color: Colors.white },
  notifBody: { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },
  notifTime: { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  deliveredBadge: { alignSelf: 'flex-start', backgroundColor: Colors.state.successBg,
                    borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2,
                    borderWidth: 1, borderColor: Colors.success[700], marginTop: 4 },
  deliveredText:  { ...TextStyle_Presets.caption, color: Colors.success[400] },
});
