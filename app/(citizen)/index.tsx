import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { useAuthStore } from '@/store/auth.store';
import { MOCK_STATS, EMERGENCY_TYPES } from '@/api/mock/mockData';
import { EmergencyService } from '@/api/services/emergency.service';

export default function CitizenHome() {
  const { user } = useAuthStore();
  const [stats]  = useState(MOCK_STATS);
  const [recentEmergencies, setRecentEmergencies] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData() {
    try {
      const result = await EmergencyService.getEmergencies();
      setRecentEmergencies(result.data.slice(0, 3));
    } catch (_) {}
  }

  useEffect(() => { loadData(); }, []);

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary[400]} />}
      testID="citizen-home"
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.name}>{user?.name ?? 'Citizen'} {'\uD83D\uDC4B'}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>SAFE</Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {[
          { label: 'Active Now',  value: String(stats.activeNow),        color: Colors.emergency[400] },
          { label: 'Resolved',    value: String(stats.resolvedToday),    color: Colors.success[400]   },
          { label: 'Volunteers',  value: String(stats.volunteersOnline), color: Colors.info[400]      },
        ].map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Big SOS button */}
      <TouchableOpacity
        style={styles.sosCTA}
        onPress={() => router.push('/(citizen)/sos')}
        testID="home-sos-button"
        activeOpacity={0.85}
      >
        <Text style={styles.sosEmoji}>{'\uD83D\uDEA8'}</Text>
        <View>
          <Text style={styles.sosTitle}>EMERGENCY SOS</Text>
          <Text style={styles.sosHint}>Hold button on next screen to activate</Text>
        </View>
      </TouchableOpacity>

      {/* Quick type shortcuts */}
      <Text style={styles.sectionTitle}>Quick Report</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
        {EMERGENCY_TYPES.slice(0, 6).map((t) => (
          <TouchableOpacity
            key={t.id}
            style={styles.typeChip}
            onPress={() => router.push({ pathname: '/(citizen)/sos', params: { type: t.id } })}
            testID={`quick-type-${t.id}`}
          >
            <Text style={styles.typeEmoji}>{t.emoji}</Text>
            <Text style={styles.typeLabel}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recent emergencies */}
      <Text style={styles.sectionTitle}>Nearby Incidents</Text>
      {recentEmergencies.map((e) => (
        <View key={e.id} style={[styles.incidentCard, e.severity === 'critical' && styles.incidentCritical]}>
          <View style={styles.incidentHeader}>
            <Text style={styles.incidentType}>{e.type.toUpperCase()}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor(e.status) + '22' }]}>
              <Text style={[styles.statusText, { color: statusColor(e.status) }]}>{e.status}</Text>
            </View>
          </View>
          <Text style={styles.incidentDesc} numberOfLines={2}>{e.description}</Text>
          <Text style={styles.incidentAddr}>{'\uD83D\uDCCD'} {e.location.address}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function statusColor(status: string) {
  return status === 'active'    ? Colors.emergency[500]
       : status === 'dispatched'? Colors.warning[500]
       : status === 'resolved'  ? Colors.success[500]
       : Colors.info[500];
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.surface.bg },
  content: { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 32 },

  header:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary },
  name:     { ...TextStyle_Presets.h3, color: Colors.white },
  badge:    { backgroundColor: Colors.state.successBg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: Colors.success[700] },
  badgeText:{ ...TextStyle_Presets.overline, color: Colors.success[400] },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 14, alignItems: 'center', gap: 4 },
  statValue:{ ...TextStyle_Presets.h3, },
  statLabel:{ ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  sosCTA: {
    backgroundColor: Colors.emergency[600],
    borderRadius: Radius.xl,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 28,
  },
  sosEmoji: { fontSize: 40 },
  sosTitle: { ...TextStyle_Presets.h4, color: Colors.white },
  sosHint:  { ...TextStyle_Presets.caption, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  sectionTitle: { ...TextStyle_Presets.h5, color: Colors.white, marginBottom: 12 },

  typeRow:  { marginBottom: 28, marginHorizontal: -SemanticSpacing.screenPadH },
  typeChip: {
    alignItems: 'center', gap: 4, backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg, paddingHorizontal: 16, paddingVertical: 12,
    marginLeft: 10, borderWidth: 1, borderColor: Colors.surface.border,
  },
  typeEmoji:{ fontSize: 24 },
  typeLabel:{ ...TextStyle_Presets.caption, color: Colors.text.secondary },

  incidentCard: {
    backgroundColor: Colors.surface.raised, borderRadius: Radius.lg,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.surface.border, gap: 6,
  },
  incidentCritical: { borderColor: Colors.emergency[700], backgroundColor: Colors.state.emergencyBg },
  incidentHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  incidentType:     { ...TextStyle_Presets.overline, color: Colors.emergency[400] },
  statusBadge:      { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  statusText:       { ...TextStyle_Presets.caption },
  incidentDesc:     { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },
  incidentAddr:     { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
});
