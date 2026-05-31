import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Share,
} from 'react-native';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useSOSStore } from '@/store/sos.store';
import type { SOSEventType, SOSTimelineEntry } from '@/types/sos.types';

const EVENT_FILTER_LABELS: { key: SOSEventType | 'all'; label: string }[] = [
  { key: 'all',              label: 'All' },
  { key: 'status_changed',   label: 'Status' },
  { key: 'alert_sent',       label: 'Alerts' },
  { key: 'evidence_captured',label: 'Evidence' },
  { key: 'note_added',       label: 'Notes' },
];

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatDate(ts: string): string {
  return new Date(ts).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

interface SessionTimelineScreenProps {
  onBack: () => void;
}

export default function SessionTimelineScreen({ onBack }: SessionTimelineScreenProps) {
  const session = useSOSStore((s) => s.session);
  const [filter, setFilter] = useState<SOSEventType | 'all'>('all');

  const events = session?.timeline ?? [];
  const filtered = useMemo(
    () => filter === 'all' ? events : events.filter((e) => e.eventType === filter),
    [events, filter],
  );

  const shareTimeline = async () => {
    if (!session) return;
    const lines = events.map(
      (e) => `[${formatTimestamp(e.timestamp)}] ${e.icon} ${e.label}${e.detail ? ` — ${e.detail}` : ''}`,
    );
    const text = `PAHAL Emergency Session #${session.id.slice(0, 8).toUpperCase()}\nStarted: ${new Date(session.startedAt).toLocaleString()}\n\n${lines.join('\n')}`;
    await Share.share({ message: text });
  };

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, SOSTimelineEntry[]>();
    for (const e of filtered) {
      const day = formatDate(e.timestamp);
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(e);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Session Timeline"
        subtitle={session ? `${events.length} events` : undefined}
        onBack={onBack}
        variant="emergency"
        actionRight={
          <TouchableOpacity
            onPress={shareTimeline}
            accessibilityLabel="Export timeline"
            accessibilityRole="button"
            style={styles.exportBtn}
          >
            <Text style={styles.exportIcon}>📤</Text>
          </TouchableOpacity>
        }
      />

      {/* Filter bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
      >
        {EVENT_FILTER_LABELS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterPill, filter === f.key && styles.filterPillActive]}
            onPress={() => setFilter(f.key)}
            accessibilityRole="radio"
            accessibilityState={{ checked: filter === f.key }}
          >
            <Text style={[styles.filterLabel, filter === f.key && styles.filterLabelActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No events in this category</Text>
          </View>
        )}

        {grouped.map(([date, entries]) => (
          <View key={date}>
            <Text style={styles.dateLabel}>{date}</Text>
            <View style={styles.timelineSection}>
              {entries.map((entry, i) => (
                <TimelineRow
                  key={entry.id}
                  entry={entry}
                  isLast={i === entries.length - 1}
                />
              ))}
            </View>
          </View>
        ))}

        {/* Session summary footer */}
        {session && (
          <View style={styles.summaryFooter}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Session ID</Text>
              <Text style={styles.summaryVal}>{session.id.slice(0, 8).toUpperCase()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Started</Text>
              <Text style={styles.summaryVal}>{new Date(session.startedAt).toLocaleString()}</Text>
            </View>
            {session.resolvedAt && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Resolved</Text>
                <Text style={styles.summaryVal}>{new Date(session.resolvedAt).toLocaleString()}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Evidence</Text>
              <Text style={styles.summaryVal}>{session.evidence.length} items</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Contacts alerted</Text>
              <Text style={styles.summaryVal}>{session.contactAlerts.length}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

function TimelineRow({ entry, isLast }: { entry: SOSTimelineEntry; isLast: boolean }) {
  return (
    <View style={row.wrap}>
      {/* Timeline spine */}
      <View style={row.spine}>
        <View style={[row.dot, { backgroundColor: entry.color }]}>
          <Text style={row.dotIcon}>{entry.icon}</Text>
        </View>
        {!isLast && <View style={row.line} />}
      </View>

      {/* Content */}
      <View style={row.content}>
        <View style={row.contentHeader}>
          <Text style={row.label}>{entry.label}</Text>
          <Text style={row.time}>{formatTimestamp(entry.timestamp)}</Text>
        </View>
        {entry.detail && (
          <Text style={row.detail}>{entry.detail}</Text>
        )}
      </View>
    </View>
  );
}

const row = StyleSheet.create({
  wrap:    { flexDirection: 'row', gap: 12 },
  spine:   { alignItems: 'center', width: 28 },
  dot: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  dotIcon: { fontSize: 14 },
  line: {
    width: 2, flex: 1, minHeight: 12,
    backgroundColor: Colors.surface.border,
    marginVertical: 4,
  },
  content:       { flex: 1, paddingBottom: 16 },
  contentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label:         { ...TextStyle_Presets.labelSmall, color: Colors.text.primary, flex: 1, marginRight: 8 },
  time:          { ...TextStyle_Presets.caption, color: Colors.text.disabled, flexShrink: 0 },
  detail:        { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 2 },
});

const styles = StyleSheet.create({
  exportBtn: { padding: 4 },
  exportIcon:{ fontSize: 18 },

  filterBar: {
    paddingHorizontal: SemanticSpacing.screenPadH,
    paddingVertical:   12, gap: 8,
  },
  filterPill: {
    borderRadius:    Radius.full, paddingVertical: 6, paddingHorizontal: 14,
    backgroundColor: Colors.surface.base, borderWidth: 1, borderColor: Colors.surface.border,
  },
  filterPillActive:  { backgroundColor: Colors.emergency[500], borderColor: Colors.emergency[500] },
  filterLabel:       { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  filterLabelActive: { color: Colors.white },

  scroll: { padding: SemanticSpacing.screenPadH, gap: 0, paddingBottom: 40 },

  dateLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary, marginBottom: 12, marginTop: 8 },
  timelineSection: {},

  emptyWrap: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyIcon: { fontSize: 40 },
  emptyText: { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary },

  summaryFooter: {
    backgroundColor: Colors.surface.base, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 10, marginTop: 16, ...Shadows.sm,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryKey: { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  summaryVal: { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
});
