/**
 * PAHAL Admin Dashboard — Mission Control Center
 * Real-time feed, KPIs, operational alerts, quick actions
 */
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Animated,
} from 'react-native';
import { router } from 'expo-router';

import { Colors }             from '@/theme/colors';
import { TextStyle_Presets }  from '@/theme/typography';
import { Spacing, Radius }    from '@/theme/spacing';
import { useAdminStore }      from '@/store/admin.store';
import { useAuthStore }       from '@/store/auth.store';
import { MockEmergencyAPI, MockAnalyticsAPI, MockAlertsAPI } from '@/api/mock/mockApi';
import {
  StatCard, OperationalAlertBanner, FilterChips, SectionHeader,
  StatusBadge, SeverityBadge, ModerationBadge, Sparkline,
} from '@/components/admin/AdminComponents';

const TYPE_EMOJI: Record<string, string> = {
  medical: '🏥', fire: '🔥', flood: '🌊', accident: '🚗',
  violence: '⚠️', disaster: '🌪️', missing: '👤', other: '🚨',
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000)   return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
}

const STATUS_FILTERS = [
  { key: null,          label: 'All' },
  { key: 'active',      label: '🔴 Active' },
  { key: 'pending',     label: '🟡 Pending' },
  { key: 'dispatched',  label: '🔵 Dispatched' },
  { key: 'resolved',    label: '✅ Resolved' },
];

export default function AdminDashboard() {
  const { emergencies, setEmergencies, filterStatus, setFilterStatus, getFiltered } = useAdminStore();
  const { user } = useAuthStore();

  const [refreshing,   setRefreshing]   = useState(false);
  const [summary,      setSummary]      = useState<any>(null);
  const [alerts,       setAlerts]       = useState<any[]>([]);
  const [trendData,    setTrendData]    = useState<number[]>([]);
  const [lastPing,     setLastPing]     = useState(Date.now());

  const pulseAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for live indicator
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const loadData = useCallback(async () => {
    try {
      const [emResult, sumResult, alertsResult, trendResult] = await Promise.all([
        MockEmergencyAPI.getEmergencies(),
        MockAnalyticsAPI.getSummary(),
        MockAlertsAPI.getAlerts(),
        MockAnalyticsAPI.getLast7DaysTrend(),
      ]);
      setEmergencies(emResult.data as any);
      setSummary(sumResult.data);
      setAlerts(alertsResult.data);
      setTrendData(trendResult.data.map((d: any) => d.incidents));
      setLastPing(Date.now());
    } catch (e) { /* silent */ }
  }, [setEmergencies]);

  // Initial load
  useEffect(() => { loadData(); }, [loadData]);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => { loadData(); }, 10_000);
    return () => clearInterval(interval);
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const acknowledgeAlert = async (alertId: string) => {
    const { MockAlertsAPI: A } = await import('@/api/mock/mockApi');
    await A.acknowledgeAlert(alertId);
    setAlerts((prev) => prev.map((a) => a.id === alertId ? { ...a, acknowledged: true } : a));
  };

  const filtered = getFiltered();
  const unackAlerts = alerts.filter((a) => !a.acknowledged);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary[400]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Mission Control</Text>
          <View style={styles.liveRow}>
            <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
            <Text style={styles.liveText}>LIVE — {new Date(lastPing).toLocaleTimeString()}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/(admin)/notifications')}>
          <Text style={styles.profileEmoji}>🔔</Text>
          {unackAlerts.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unackAlerts.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Operational Alerts ── */}
      {unackAlerts.length > 0 && (
        <View style={styles.section}>
          {unackAlerts.slice(0, 3).map((alert) => (
            <OperationalAlertBanner
              key={alert.id}
              level={alert.level}
              title={alert.title}
              body={alert.body}
              acknowledged={alert.acknowledged}
              onAcknowledge={() => acknowledgeAlert(alert.id)}
            />
          ))}
        </View>
      )}

      {/* ── KPI Stats Row ── */}
      {summary && (
        <View style={styles.section}>
          <View style={styles.statsRow}>
            <StatCard label="Active"   value={summary.activeNow}        color={Colors.emergency[500]} icon="🔴" urgent={summary.activeNow > 3} />
            <StatCard label="Pending"  value={summary.pendingModeration} color={Colors.warning[500]}  icon="⏳" urgent={summary.pendingModeration > 0} />
            <StatCard label="Resolved" value={summary.resolvedToday}     color={Colors.success[500]}  icon="✅" />
            <StatCard label="Vol. Online" value={summary.volunteersOnline} color={Colors.info[400]} icon="👥" />
          </View>
          <View style={styles.statsRow}>
            <StatCard label="Avg Response"  value={`${summary.avgResponseTimeMins}m`}    color={Colors.primary[400]}  icon="⚡" />
            <StatCard label="SLA Breaches"  value={summary.slaBreachCount}               color={summary.slaBreachCount > 0 ? '#EF4444' : Colors.success[500]} icon="📋" urgent={summary.slaBreachCount > 0} />
            <StatCard label="Escalated"     value={summary.escalatedToday}               color={Colors.ai[400]}       icon="🚨" />
            <StatCard label="Total Today"   value={summary.totalIncidents}               color={Colors.text.secondary} icon="📊" />
          </View>
        </View>
      )}

      {/* ── 7-Day Trend Sparkline ── */}
      {trendData.length > 0 && (
        <View style={styles.section}>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendLabel}>7-Day Incident Trend</Text>
              <Text style={styles.trendPeak}>Peak: {Math.max(...trendData)}</Text>
            </View>
            <Sparkline data={trendData} color={Colors.primary[400]} height={48} />
            <View style={styles.trendDays}>
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => (
                <Text key={d} style={styles.trendDay}>{d}</Text>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* ── Quick Actions ── */}
      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.quickActions}>
          {[
            { label: '📋 Moderation Queue', route: '/(admin)/moderation', color: Colors.warning[500], desc: 'Review pending incidents' },
            { label: '📊 Analytics', route: '/(admin)/analytics', color: Colors.primary[400], desc: 'Reports & insights' },
            { label: '👥 User Mgmt', route: '/(admin)/users', color: Colors.success[500], desc: 'Manage accounts' },
            { label: '🚨 All Incidents', route: '/(admin)/incidents', color: Colors.emergency[500], desc: 'Full incident table' },
          ].map((action) => (
            <TouchableOpacity
              key={action.route}
              style={styles.quickAction}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.7}
            >
              <Text style={[styles.qaLabel, { color: action.color }]}>{action.label}</Text>
              <Text style={styles.qaDesc}>{action.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── Live Emergency Feed ── */}
      <View style={styles.section}>
        <SectionHeader
          title="Live Feed"
          count={filtered.length}
          action="All Incidents →"
          onAction={() => router.push('/(admin)/incidents')}
        />
        <FilterChips options={STATUS_FILTERS} selected={filterStatus} onSelect={setFilterStatus} />
        <View style={{ height: 12 }} />

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>No incidents in this filter</Text>
          </View>
        ) : (
          filtered.slice(0, 10).map((em) => (
            <TouchableOpacity
              key={em.id}
              style={styles.feedCard}
              onPress={() => router.push({ pathname: '/(admin)/emergency/[id]', params: { id: em.id } })}
              activeOpacity={0.75}
            >
              <View style={[styles.severityBar, {
                backgroundColor: em.severity === 'critical' ? '#EF4444' :
                                  em.severity === 'high'     ? '#F97316' :
                                  em.severity === 'medium'   ? '#F59E0B' : '#22C55E',
              }]} />
              <View style={styles.feedCardContent}>
                <View style={styles.feedTop}>
                  <Text style={styles.feedEmoji}>{TYPE_EMOJI[em.type] ?? '🚨'}</Text>
                  <Text style={styles.feedType}>{em.type.toUpperCase()}</Text>
                  <Text style={styles.feedId}>#{em.id.slice(-4)}</Text>
                  <View style={{ flex: 1 }} />
                  <StatusBadge status={em.status} />
                </View>
                <Text style={styles.feedDesc} numberOfLines={1}>{em.description}</Text>
                <View style={styles.feedBottom}>
                  <Text style={styles.feedMeta} numberOfLines={1}>📍 {em.location.address}</Text>
                  <Text style={styles.feedTime}>{timeAgo(em.createdAt)}</Text>
                </View>
                <View style={styles.feedBadgeRow}>
                  <SeverityBadge severity={em.severity} />
                  <ModerationBadge status={em.moderationStatus} />
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:         { flex: 1, backgroundColor: Colors.surface.bg },
  content:        { padding: Spacing[4], paddingBottom: 100 },

  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 52, marginBottom: Spacing[4] },
  greeting:       { ...TextStyle_Presets.h2, color: Colors.text.primary },
  liveRow:        { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  liveDot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E' },
  liveText:       { ...TextStyle_Presets.caption, color: Colors.success[500] },
  profileBtn:     { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface.raised, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.surface.border },
  profileEmoji:   { fontSize: 20 },
  badge:          { position: 'absolute', top: -4, right: -4, backgroundColor: '#EF4444', borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText:      { ...TextStyle_Presets.overline, color: '#FFF', fontSize: 9 },

  section:        { marginBottom: Spacing[6] },
  statsRow:       { flexDirection: 'row', gap: Spacing[2], marginBottom: Spacing[2] },

  trendCard:      { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: Spacing[4], borderWidth: 1, borderColor: Colors.surface.border },
  trendHeader:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing[3] },
  trendLabel:     { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },
  trendPeak:      { ...TextStyle_Presets.caption, color: Colors.primary[400] },
  trendDays:      { flexDirection: 'row', justifyContent: 'space-around', marginTop: 6 },
  trendDay:       { ...TextStyle_Presets.overline, fontSize: 9, color: Colors.text.disabled },

  quickActions:   { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2] },
  quickAction:    { flex: 1, minWidth: '45%', backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: Spacing[4], borderWidth: 1, borderColor: Colors.surface.border },
  qaLabel:        { ...TextStyle_Presets.labelMedium, fontWeight: '700', marginBottom: 4 },
  qaDesc:         { ...TextStyle_Presets.caption, color: Colors.text.disabled },

  feedCard:       { flexDirection: 'row', backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, marginBottom: Spacing[2], overflow: 'hidden', borderWidth: 1, borderColor: Colors.surface.border },
  severityBar:    { width: 4 },
  feedCardContent:{ flex: 1, padding: 12 },
  feedTop:        { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  feedEmoji:      { fontSize: 18 },
  feedType:       { ...TextStyle_Presets.labelSmall, color: Colors.text.primary, fontWeight: '700' },
  feedId:         { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  feedDesc:       { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary, marginBottom: 6 },
  feedBottom:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  feedMeta:       { ...TextStyle_Presets.caption, color: Colors.text.disabled, flex: 1 },
  feedTime:       { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  feedBadgeRow:   { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },

  empty:          { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:      { fontSize: 40, marginBottom: 12 },
  emptyText:      { ...TextStyle_Presets.bodyMedium, color: Colors.text.disabled },
});
