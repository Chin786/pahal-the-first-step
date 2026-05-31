import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Share,
} from 'react-native';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { INCIDENT_CATEGORIES } from '@/types/incident.types';
import type {
  IncidentRecord, IncidentTimelineEvent,
  IncidentTimelineEventType,
} from '@/types/incident.types';

// ─── Mock data (replace with API/store) ───────────────────────────────────────

const MOCK_INCIDENTS: IncidentRecord[] = [
  {
    id: 'INC001', draftId: 'd1', category: 'fire', severity: 'critical',
    title: 'Factory fire near GT Road',
    description: 'Large fire visible from the highway. Multiple vehicles and factory shed burning.',
    address: 'Plot 22, Industrial Area, Sector 3',
    status: 'in_progress', mediaCount: 4, reportedAt: new Date(Date.now() - 3600_000).toISOString(),
    updatedAt: new Date(Date.now() - 600_000).toISOString(),
    timeline: [
      { id: 't1', type: 'reported',     message: 'Incident reported by citizen',          timestamp: new Date(Date.now() - 3600_000).toISOString(), author: 'You' },
      { id: 't2', type: 'acknowledged', message: 'Control room acknowledged',              timestamp: new Date(Date.now() - 3400_000).toISOString(), author: 'PAHAL' },
      { id: 't3', type: 'assigned',     message: 'Fire brigade unit dispatched',          timestamp: new Date(Date.now() - 3200_000).toISOString(), author: 'Dispatcher' },
      { id: 't4', type: 'update',       message: 'Units on site, fire partially contained', timestamp: new Date(Date.now() - 1800_000).toISOString(), author: 'Unit 7' },
    ],
  },
  {
    id: 'INC002', draftId: 'd2', category: 'road_accident', severity: 'high',
    title: 'Multi-vehicle collision on NH-44',
    description: '3 vehicles involved, 2 persons injured. Road partially blocked.',
    address: 'NH-44, near Ambala Toll Plaza',
    status: 'resolved', mediaCount: 2, reportedAt: new Date(Date.now() - 86400_000).toISOString(),
    updatedAt: new Date(Date.now() - 82800_000).toISOString(), resolvedAt: new Date(Date.now() - 82800_000).toISOString(),
    timeline: [
      { id: 't5', type: 'reported',  message: 'Accident reported',           timestamp: new Date(Date.now() - 86400_000).toISOString(), author: 'You' },
      { id: 't6', type: 'assigned',  message: 'Ambulance dispatched',        timestamp: new Date(Date.now() - 86200_000).toISOString(), author: 'Control Room' },
      { id: 't7', type: 'resolved',  message: 'Scene cleared, victims taken to hospital', timestamp: new Date(Date.now() - 82800_000).toISOString(), author: 'Unit 3' },
    ],
  },
  {
    id: 'INC003', draftId: 'd3', category: 'flood', severity: 'high',
    title: 'Waterlogging on main market road',
    description: 'Heavy rain caused 3-feet flooding. Shops submerged.',
    address: 'Main Market, Sector 12',
    status: 'open', mediaCount: 6, reportedAt: new Date(Date.now() - 7200_000).toISOString(),
    updatedAt: new Date(Date.now() - 6000_000).toISOString(),
    timeline: [
      { id: 't8', type: 'reported',     message: 'Flood reported by citizen', timestamp: new Date(Date.now() - 7200_000).toISOString(), author: 'You' },
      { id: 't9', type: 'acknowledged', message: 'Acknowledged by municipality', timestamp: new Date(Date.now() - 6600_000).toISOString(), author: 'MCH' },
    ],
  },
];

const EVENT_META: Record<IncidentTimelineEventType, { icon: string; color: string }> = {
  reported:    { icon: '📋', color: Colors.emergency[400] },
  acknowledged:{ icon: '✅', color: Colors.info[400] },
  assigned:    { icon: '🚑', color: Colors.info[400] },
  update:      { icon: '🔄', color: Colors.text.secondary },
  media_added: { icon: '📷', color: Colors.warning[400] },
  resolved:    { icon: '✓',  color: Colors.success[400] },
  closed:      { icon: '🔒', color: Colors.text.disabled },
  escalated:   { icon: '⬆️', color: Colors.emergency[400] },
};

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  open:       { label: 'Open',       color: Colors.emergency[400], bg: Colors.state.emergencyBg },
  in_progress:{ label: 'In Progress',color: Colors.info[400],       bg: Colors.state.infoBg },
  resolved:   { label: 'Resolved',   color: Colors.success[400],    bg: Colors.state.successBg },
  closed:     { label: 'Closed',     color: Colors.text.disabled,   bg: Colors.surface.overlay },
};

type FilterTab = 'all' | 'open' | 'in_progress' | 'resolved';
const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all',         label: 'All' },
  { key: 'open',        label: 'Open' },
  { key: 'in_progress', label: 'Active' },
  { key: 'resolved',    label: 'Resolved' },
];

interface IncidentTimelineScreenProps {
  onBack:            () => void;
  onNewIncident:     () => void;
}

export default function IncidentTimelineScreen({ onBack, onNewIncident }: IncidentTimelineScreenProps) {
  const [filter,   setFilter]   = useState<FilterTab>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const incidents = MOCK_INCIDENTS; // replace with store/API

  const filtered = useMemo(
    () => filter === 'all' ? incidents : incidents.filter((i) => i.status === filter),
    [incidents, filter],
  );

  const shareIncident = async (inc: IncidentRecord) => {
    await Share.share({
      message: `🚨 Incident #${inc.id}\n${inc.title}\nStatus: ${inc.status.replace('_',' ')}\nLocation: ${inc.address ?? 'Unknown'}\nReported via PAHAL`,
    });
  };

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="My Reports"
        subtitle={`${incidents.length} incidents`}
        onBack={onBack}
        variant="default"
        actionRight={
          <TouchableOpacity
            style={styles.newBtn}
            onPress={onNewIncident}
            accessibilityRole="button"
            accessibilityLabel="Report new incident"
          >
            <Text style={styles.newBtnText}>+ New</Text>
          </TouchableOpacity>
        }
      />

      {/* Filter tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
      >
        {FILTER_TABS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
            accessibilityRole="radio"
            accessibilityState={{ checked: filter === f.key }}
          >
            <Text style={[styles.filterTabLabel, filter === f.key && styles.filterTabLabelActive]}>
              {f.label}
            </Text>
            <Text style={[styles.filterTabCount, filter === f.key && { color: Colors.white }]}>
              {f.key === 'all'
                ? incidents.length
                : incidents.filter((i) => i.status === f.key).length}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No {filter === 'all' ? '' : filter.replace('_',' ')} incidents</Text>
          </View>
        )}

        {filtered.map((inc) => (
          <IncidentCard
            key={inc.id}
            incident={inc}
            isExpanded={expanded === inc.id}
            onToggle={() => setExpanded(expanded === inc.id ? null : inc.id)}
            onShare={() => shareIncident(inc)}
          />
        ))}
      </ScrollView>
    </SafeScreen>
  );
}

function IncidentCard({
  incident, isExpanded, onToggle, onShare,
}: {
  incident:   IncidentRecord;
  isExpanded: boolean;
  onToggle:   () => void;
  onShare:    () => void;
}) {
  const cat  = INCIDENT_CATEGORIES[incident.category];
  const sm   = STATUS_META[incident.status];
  const elap = Math.floor((Date.now() - new Date(incident.reportedAt).getTime()) / 60_000);
  const eStr = elap < 60 ? `${elap}m ago` : `${Math.floor(elap / 60)}h ${elap % 60}m ago`;

  return (
    <View style={styles.card}>
      {/* Category accent */}
      <View style={[styles.cardAccent, { backgroundColor: cat.color }]} />

      <View style={styles.cardContent}>
        {/* Header row */}
        <TouchableOpacity style={styles.cardHeader} onPress={onToggle} accessibilityRole="button">
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.cardEmoji}>{cat.emoji}</Text>
            <View style={styles.cardTitleWrap}>
              <Text style={styles.cardTitle} numberOfLines={isExpanded ? 4 : 1}>{incident.title}</Text>
              <Text style={styles.cardMeta}>#{incident.id}  ·  {eStr}</Text>
            </View>
          </View>
          <View style={styles.cardHeaderRight}>
            <View style={[styles.statusBadge, { backgroundColor: sm.bg }]}>
              <Text style={[styles.statusText, { color: sm.color }]}>{sm.label}</Text>
            </View>
            <Text style={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <Text style={styles.statItem}>📸 {incident.mediaCount}</Text>
          {incident.address && <Text style={styles.statItem} numberOfLines={1}>📍 {incident.address}</Text>}
        </View>

        {/* Expanded timeline */}
        {isExpanded && (
          <>
            <View style={styles.divider} />
            <Text style={styles.timelineLabel}>Timeline</Text>
            <View style={styles.timeline}>
              {incident.timeline.map((ev, i) => (
                <TimelineEventRow
                  key={ev.id}
                  event={ev}
                  isLast={i === incident.timeline.length - 1}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.shareBtn} onPress={onShare}
              accessibilityRole="button" accessibilityLabel="Share incident">
              <Text style={styles.shareBtnText}>📤 Share Report</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

function TimelineEventRow({
  event, isLast,
}: { event: IncidentTimelineEvent; isLast: boolean }) {
  const meta = EVENT_META[event.type];
  const time = new Date(event.timestamp);
  return (
    <View style={tl.row}>
      <View style={tl.left}>
        <View style={[tl.dot, { backgroundColor: meta.color + '30', borderColor: meta.color }]}>
          <Text style={tl.dotIcon}>{meta.icon}</Text>
        </View>
        {!isLast && <View style={tl.line} />}
      </View>
      <View style={tl.content}>
        <View style={tl.contentRow}>
          <Text style={tl.message}>{event.message}</Text>
          <Text style={tl.time}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        {event.author && (
          <Text style={tl.author}>{event.author}</Text>
        )}
      </View>
    </View>
  );
}

const tl = StyleSheet.create({
  row:        { flexDirection: 'row', gap: 10 },
  left:       { alignItems: 'center', width: 24 },
  dot: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  dotIcon:    { fontSize: 11 },
  line:       { width: 1.5, flex: 1, minHeight: 12, backgroundColor: Colors.surface.border, marginVertical: 2 },
  content:    { flex: 1, paddingBottom: 14, gap: 2 },
  contentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  message:    { ...TextStyle_Presets.bodySmall, color: Colors.text.primary, flex: 1, marginRight: 8 },
  time:       { ...TextStyle_Presets.caption, color: Colors.text.disabled, flexShrink: 0 },
  author:     { ...TextStyle_Presets.caption, color: Colors.text.disabled },
});

const styles = StyleSheet.create({
  newBtn:    { padding: 4 },
  newBtnText:{ ...TextStyle_Presets.labelSmall, color: Colors.info[400] },

  filterBar: { paddingHorizontal: SemanticSpacing.screenPadH, paddingVertical: 12, gap: 8 },
  filterTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.full, paddingVertical: 6, paddingHorizontal: 14,
    backgroundColor: Colors.surface.base, borderWidth: 1, borderColor: Colors.surface.border,
  },
  filterTabActive:      { backgroundColor: Colors.emergency[500], borderColor: Colors.emergency[500] },
  filterTabLabel:       { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  filterTabLabelActive: { color: Colors.white },
  filterTabCount: {
    ...TextStyle_Presets.labelXS, color: Colors.text.disabled,
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.full,
    paddingHorizontal: 6, paddingVertical: 1,
    minWidth: 18, textAlign: 'center',
  },

  scroll: { padding: SemanticSpacing.screenPadH, gap: 12, paddingBottom: 40 },

  emptyWrap:  { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIcon:  { fontSize: 48 },
  emptyTitle: { ...TextStyle_Presets.h5, color: Colors.text.secondary },

  card: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    overflow: 'hidden', ...Shadows.sm,
  },
  cardAccent:  { height: 3, width: '100%' },
  cardContent: { padding: SemanticSpacing.insetLG, gap: 8 },
  cardHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardHeaderLeft:  { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  cardHeaderRight: { alignItems: 'flex-end', gap: 6 },
  cardEmoji:   { fontSize: 26, lineHeight: 30 },
  cardTitleWrap:{ flex: 1 },
  cardTitle:   { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  cardMeta:    { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 2 },
  statusBadge: { borderRadius: Radius.full, paddingVertical: 3, paddingHorizontal: 9 },
  statusText:  { ...TextStyle_Presets.overline },
  expandIcon:  { color: Colors.text.disabled, fontSize: 10 },
  statsRow:    { flexDirection: 'row', gap: 12, alignItems: 'center' },
  statItem:    { ...TextStyle_Presets.caption, color: Colors.text.tertiary, flex: 1 },
  divider:     { height: 1, backgroundColor: Colors.surface.border },
  timelineLabel:{ ...TextStyle_Presets.overline, color: Colors.text.tertiary },
  timeline:    { gap: 0 },
  shareBtn: {
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.surface.border,
    paddingVertical: 10, alignItems: 'center',
  },
  shareBtnText: { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
});
