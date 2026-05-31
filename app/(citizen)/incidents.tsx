/**
 * PAHAL Citizen — My Incidents
 * Full incident history for the logged-in citizen.
 */
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { Colors }            from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Spacing, Radius }   from '@/theme/spacing';
import { useAuthStore }      from '@/store/auth.store';
import { MockEmergencyAPI }  from '@/api/mock/mockApi';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const TYPE_EMOJI: Record<string, string> = {
  medical: '🏥', fire: '🔥', flood: '🌊', accident: '🚗',
  violence: '⚠️', disaster: '🌪️', missing: '👤', other: '🚨',
};

const SEVERITY_COLOR: Record<string, string> = {
  critical: '#EF4444', high: '#F97316', medium: '#F59E0B', low: '#22C55E',
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  pending:    { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)',  label: 'Pending' },
  active:     { color: '#EF4444', bg: 'rgba(239,68,68,0.12)',   label: 'Active' },
  dispatched: { color: '#3B82F6', bg: 'rgba(59,130,246,0.12)', label: 'Help Dispatched' },
  resolved:   { color: '#22C55E', bg: 'rgba(34,197,94,0.12)',  label: 'Resolved' },
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000)    return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(iso).toLocaleDateString();
}

const FILTER_OPTS = [
  { key: null,         label: 'All' },
  { key: 'active',     label: '🔴 Active' },
  { key: 'pending',    label: '🟡 Pending' },
  { key: 'dispatched', label: '🔵 Dispatched' },
  { key: 'resolved',   label: '✅ Resolved' },
];

// ─── Incident Card ────────────────────────────────────────────────────────────
function IncidentCard({ item }: { item: any }) {
  const statusCfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
  const severityColor = SEVERITY_COLOR[item.severity] ?? '#64748B';

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: severityColor }]}
      onPress={() => router.push({
        pathname: '/(citizen)/status' as any,
        params: { id: item.id },
      })}
      activeOpacity={0.75}
      testID={`incident-card-${item.id}`}
    >
      {/* Header */}
      <View style={styles.cardHeader}>
        <Text style={styles.cardEmoji}>{TYPE_EMOJI[item.type] ?? '🚨'}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardType}>{item.type.charAt(0).toUpperCase() + item.type.slice(1)} Emergency</Text>
          <Text style={styles.cardId}>#{item.id.toUpperCase().slice(-6)}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}>
          <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

      {/* Footer */}
      <View style={styles.cardFooter}>
        <Text style={styles.cardFooterText} numberOfLines={1}>
          📍 {item.location?.address ?? 'Unknown location'}
        </Text>
        <Text style={styles.cardTime}>{timeAgo(item.createdAt)}</Text>
      </View>

      {/* Responder chip */}
      {item.responders?.length > 0 && (
        <View style={styles.responderChip}>
          <Text style={styles.responderText}>
            🤝 {item.responders.length} responder{item.responders.length > 1 ? 's' : ''} assigned
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function CitizenIncidents() {
  const { user } = useAuthStore();
  const [incidents,  setIncidents]  = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter,     setFilter]     = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await MockEmergencyAPI.getEmergencies(
        filter ? { status: filter } : undefined,
      );
      // Filter to only this user's incidents
      const mine = result.data.filter(
        (e: any) => e.userId === user?.id || e.userName === user?.name,
      );
      setIncidents(mine);
    } catch { /* silent */ }
    finally  { setLoading(false); setRefreshing(false); }
  }, [filter, user]);

  // Reload whenever screen comes into focus or filter changes
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));

  const onRefresh = () => { setRefreshing(true); load(); };

  const activeCount = incidents.filter((i) => ['active', 'pending', 'dispatched'].includes(i.status)).length;

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Incidents</Text>
        {activeCount > 0 && (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>{activeCount} active</Text>
          </View>
        )}
      </View>

      {/* Filter row */}
      <View style={styles.filterScroll}>
        {FILTER_OPTS.map((opt) => (
          <TouchableOpacity
            key={String(opt.key)}
            style={[styles.chip, filter === opt.key && styles.chipActive]}
            onPress={() => { setFilter(opt.key); setLoading(true); }}
            testID={`filter-${opt.key ?? 'all'}`}
          >
            <Text style={[styles.chipText, filter === opt.key && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary[400]} />
          <Text style={styles.loadingText}>Loading incidents…</Text>
        </View>
      ) : (
        <FlatList
          data={incidents}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <IncidentCard item={item} />}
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
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>No incidents yet</Text>
              <Text style={styles.emptySubtitle}>
                Your reported emergencies will appear here
              </Text>
              <TouchableOpacity
                style={styles.sosBtn}
                onPress={() => router.push('/(citizen)/sos' as any)}
                testID="incidents-report-sos"
              >
                <Text style={styles.sosBtnText}>🚨 Report Emergency</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: Colors.surface.bg },
  header:  {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 56,
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[3],
  },
  title:          { ...TextStyle_Presets.h2, color: Colors.text.primary },
  activeBadge:    { backgroundColor: 'rgba(239,68,68,0.15)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: Colors.emergency[500] },
  activeBadgeText:{ ...TextStyle_Presets.labelSmall, color: Colors.emergency[400] },

  filterScroll: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: Spacing[4], paddingBottom: Spacing[3] },
  chip:         { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surface.raised, borderWidth: 1, borderColor: Colors.surface.border },
  chipActive:   { backgroundColor: Colors.primary[600], borderColor: Colors.primary[500] },
  chipText:     { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  chipTextActive:{ color: '#FFF' },

  list:    { paddingHorizontal: Spacing[4], paddingBottom: 100 },

  card:   {
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.surface.border,
  },
  cardHeader:  { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  cardEmoji:   { fontSize: 28 },
  cardMeta:    { flex: 1 },
  cardType:    { ...TextStyle_Presets.labelMedium, color: Colors.text.primary, fontWeight: '700' },
  cardId:      { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 2 },
  statusPill:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  statusText:  { ...TextStyle_Presets.overline, fontWeight: '700', fontSize: 10 },
  cardDesc:    { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary, lineHeight: 20, marginBottom: 10 },
  cardFooter:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardFooterText: { ...TextStyle_Presets.caption, color: Colors.text.disabled, flex: 1 },
  cardTime:    { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  responderChip: { marginTop: 10, backgroundColor: 'rgba(34,197,94,0.1)', borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.success[700] },
  responderText: { ...TextStyle_Presets.caption, color: Colors.success[400] },

  center:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled },

  empty:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  emptyIcon:    { fontSize: 56, marginBottom: 16 },
  emptyTitle:   { ...TextStyle_Presets.h4, color: Colors.text.primary, marginBottom: 8 },
  emptySubtitle:{ ...TextStyle_Presets.bodySmall, color: Colors.text.disabled, textAlign: 'center', maxWidth: 260, marginBottom: 28 },
  sosBtn:       { backgroundColor: Colors.emergency[600], borderRadius: Radius.lg, paddingHorizontal: 24, paddingVertical: 13 },
  sosBtnText:   { ...TextStyle_Presets.buttonMedium, color: '#FFF' },
});
