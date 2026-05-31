/**
 * PAHAL Admin Components — Shared reusable pieces
 * StatusBadge, SeverityBadge, ModerationBadge, ActionMenu, AdminTable,
 * ModerationCard, AnalyticsWidget, OperationalAlertBanner, StatCard
 */
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView,
  Animated, TextInput, Pressable, ActivityIndicator,
} from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Spacing, Radius } from '@/theme/spacing';

// ─── Status Badge ─────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:    { color: Colors.warning[500],    bg: Colors.state.warningBg,   label: 'Pending' },
  active:     { color: Colors.emergency[500],  bg: Colors.state.emergencyBg, label: 'Active' },
  dispatched: { color: Colors.primary[400],    bg: Colors.state.primaryBg,   label: 'Dispatched' },
  resolved:   { color: Colors.success[500],    bg: Colors.state.successBg,   label: 'Resolved' },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? { color: Colors.text.tertiary, bg: Colors.state.disabledBg, label: status };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

// ─── Severity Badge ───────────────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  critical: { color: '#EF4444', bg: 'rgba(239,68,68,0.15)',   label: '🔴 Critical' },
  high:     { color: '#F97316', bg: 'rgba(249,115,22,0.15)',  label: '🟠 High' },
  medium:   { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)',  label: '🟡 Medium' },
  low:      { color: '#22C55E', bg: 'rgba(34,197,94,0.15)',   label: '🟢 Low' },
};

export function SeverityBadge({ severity }: { severity: string }) {
  const cfg = SEVERITY_CONFIG[severity as keyof typeof SEVERITY_CONFIG] ?? { color: Colors.text.tertiary, bg: Colors.state.disabledBg, label: severity };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.badgeText, { color: cfg.color, fontWeight: '700' }]}>{cfg.label}</Text>
    </View>
  );
}

// ─── Moderation Status Badge ──────────────────────────────────────────────────
const MOD_CONFIG = {
  pending:   { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)',  label: '⏳ Pending Review' },
  verified:  { color: '#22C55E', bg: 'rgba(34,197,94,0.15)',   label: '✅ Verified' },
  rejected:  { color: '#64748B', bg: 'rgba(100,116,139,0.15)', label: '❌ Rejected' },
  escalated: { color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)',  label: '🚨 Escalated' },
};

export function ModerationBadge({ status }: { status: string }) {
  const cfg = MOD_CONFIG[status as keyof typeof MOD_CONFIG] ?? { color: Colors.text.tertiary, bg: Colors.state.disabledBg, label: status };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

// ─── Operational Alert Banner ─────────────────────────────────────────────────
const ALERT_CONFIG = {
  critical: { color: '#EF4444', bg: 'rgba(239,68,68,0.12)', border: '#EF4444', icon: '🚨' },
  warning:  { color: '#F97316', bg: 'rgba(249,115,22,0.10)', border: '#F97316', icon: '⚠️' },
  info:     { color: '#0EA5E9', bg: 'rgba(14,165,233,0.10)', border: '#0EA5E9', icon: 'ℹ️' },
};

interface OperationalAlertProps {
  level: string;
  title: string;
  body: string;
  acknowledged?: boolean;
  onAcknowledge?: () => void;
}

export function OperationalAlertBanner({ level, title, body, acknowledged, onAcknowledge }: OperationalAlertProps) {
  const cfg = ALERT_CONFIG[level as keyof typeof ALERT_CONFIG] ?? ALERT_CONFIG.info;
  if (acknowledged) return null;
  return (
    <View style={[styles.alertBanner, { backgroundColor: cfg.bg, borderLeftColor: cfg.border }]}>
      <View style={styles.alertContent}>
        <Text style={styles.alertIcon}>{cfg.icon}</Text>
        <View style={styles.alertText}>
          <Text style={[styles.alertTitle, { color: cfg.color }]}>{title}</Text>
          <Text style={styles.alertBody}>{body}</Text>
        </View>
      </View>
      {onAcknowledge && (
        <TouchableOpacity style={[styles.ackBtn, { borderColor: cfg.color }]} onPress={onAcknowledge}>
          <Text style={[styles.ackBtnText, { color: cfg.color }]}>ACK</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  color?: string;
  icon?: string;
  urgent?: boolean;
}

export function StatCard({ label, value, subtitle, color = Colors.primary[400], icon, urgent }: StatCardProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    if (!urgent) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.04, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [urgent, pulse]);

  return (
    <Animated.View style={[styles.statCard, urgent && { borderColor: color, borderWidth: 1 }, urgent && { transform: [{ scale: pulse }] }]}>
      {icon && <Text style={styles.statIcon}>{icon}</Text>}
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </Animated.View>
  );
}

// ─── Mini Bar Chart Widget ────────────────────────────────────────────────────
interface BarChartProps {
  data: Array<{ label: string; value: number; color?: string }>;
  title: string;
  maxValue?: number;
}

export function MiniBarChart({ data, title, maxValue }: BarChartProps) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      {data.map((item, i) => (
        <View key={i} style={styles.barRow}>
          <Text style={styles.barLabel} numberOfLines={1}>{item.label}</Text>
          <View style={styles.barTrack}>
            <View
              style={[styles.barFill, {
                width: `${Math.max((item.value / max) * 100, 2)}%` as any,
                backgroundColor: item.color ?? Colors.primary[500],
              }]}
            />
          </View>
          <Text style={styles.barValue}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Trend Sparkline ──────────────────────────────────────────────────────────
interface SparklineProps {
  data: number[];
  color?: string;
  height?: number;
}

export function Sparkline({ data, color = Colors.primary[400], height = 40 }: SparklineProps) {
  const max = Math.max(...data, 1);
  return (
    <View style={[styles.sparkline, { height }]}>
      {data.map((v, i) => (
        <View
          key={i}
          style={[styles.sparkBar, {
            height: `${Math.max((v / max) * 100, 8)}%` as any,
            backgroundColor: i === data.length - 1 ? color : `${color}66`,
            flex: 1,
            marginHorizontal: 1,
            borderRadius: 2,
          }]}
        />
      ))}
    </View>
  );
}

// ─── Admin Table ──────────────────────────────────────────────────────────────
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  width?: number;
  flex?: number;
  render?: (item: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
}

interface AdminTableProps<T extends { id: string }> {
  columns: TableColumn<T>[];
  data: T[];
  onRowPress?: (item: T) => void;
  emptyText?: string;
  loading?: boolean;
}

export function AdminTable<T extends { id: string }>({
  columns, data, onRowPress, emptyText = 'No data found', loading,
}: AdminTableProps<T>) {
  if (loading) {
    return (
      <View style={styles.tableLoading}>
        <ActivityIndicator size="small" color={Colors.primary[400]} />
        <Text style={styles.tableLoadingText}>Loading...</Text>
      </View>
    );
  }
  return (
    <View style={styles.table}>
      {/* Header */}
      <View style={[styles.tableRow, styles.tableHeader]}>
        {columns.map((col) => (
          <Text
            key={String(col.key)}
            style={[
              styles.tableHeaderCell,
              col.flex ? { flex: col.flex } : { width: col.width ?? 100 },
              col.align === 'right' && { textAlign: 'right' },
              col.align === 'center' && { textAlign: 'center' },
            ]}
          >
            {col.label.toUpperCase()}
          </Text>
        ))}
      </View>
      {/* Rows */}
      {data.length === 0 ? (
        <View style={styles.tableEmpty}>
          <Text style={styles.tableEmptyText}>{emptyText}</Text>
        </View>
      ) : (
        data.map((item, idx) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
            onPress={() => onRowPress?.(item)}
            activeOpacity={onRowPress ? 0.7 : 1}
          >
            {columns.map((col) => (
              <View
                key={String(col.key)}
                style={[
                  styles.tableCell,
                  col.flex ? { flex: col.flex } : { width: col.width ?? 100 },
                  col.align === 'right'  && { alignItems: 'flex-end' },
                  col.align === 'center' && { alignItems: 'center' },
                ]}
              >
                {col.render
                  ? col.render(item)
                  : <Text style={styles.tableCellText} numberOfLines={1}>{String((item as any)[col.key] ?? '—')}</Text>}
              </View>
            ))}
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}

// ─── Moderation Card ─────────────────────────────────────────────────────────
interface ModerationCardProps {
  emergency: {
    id: string; type: string; severity: string; status: string;
    userName: string; location: { address: string };
    description: string; createdAt: string;
    moderationStatus: string; evidence: any[];
  };
  onVerify:   (id: string) => void;
  onReject:   (id: string) => void;
  onEscalate: (id: string) => void;
  onView:     (id: string) => void;
  loading?:   boolean;
}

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

export function ModerationCard({ emergency: em, onVerify, onReject, onEscalate, onView, loading }: ModerationCardProps) {
  const severityCfg = SEVERITY_CONFIG[em.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.low;
  return (
    <View style={[styles.modCard, { borderLeftColor: severityCfg.color }]}>
      {/* Header row */}
      <View style={styles.modCardHeader}>
        <View style={styles.modCardLeft}>
          <Text style={styles.modCardEmoji}>{TYPE_EMOJI[em.type] ?? '🚨'}</Text>
          <View>
            <Text style={styles.modCardType}>{em.type.toUpperCase()} · #{em.id.slice(-4)}</Text>
            <Text style={styles.modCardUser}>👤 {em.userName}</Text>
          </View>
        </View>
        <View style={styles.modCardBadges}>
          <SeverityBadge severity={em.severity} />
          <StatusBadge status={em.status} />
        </View>
      </View>

      {/* Description */}
      <Text style={styles.modCardDesc} numberOfLines={2}>{em.description}</Text>

      {/* Location + time + evidence */}
      <View style={styles.modCardMeta}>
        <Text style={styles.modCardMetaText}>📍 {em.location.address}</Text>
        <Text style={styles.modCardMetaText}>🕐 {timeAgo(em.createdAt)}</Text>
        {em.evidence.length > 0 && (
          <Text style={[styles.modCardMetaText, { color: Colors.primary[400] }]}>
            📎 {em.evidence.length} file{em.evidence.length > 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.modCardActions}>
        <TouchableOpacity style={styles.btnView} onPress={() => onView(em.id)}>
          <Text style={styles.btnViewText}>View</Text>
        </TouchableOpacity>
        {em.moderationStatus !== 'verified' && (
          <TouchableOpacity style={styles.btnVerify} onPress={() => onVerify(em.id)} disabled={loading}>
            <Text style={styles.btnVerifyText}>✓ Verify</Text>
          </TouchableOpacity>
        )}
        {em.moderationStatus !== 'escalated' && (
          <TouchableOpacity style={styles.btnEscalate} onPress={() => onEscalate(em.id)} disabled={loading}>
            <Text style={styles.btnEscalateText}>↑ Escalate</Text>
          </TouchableOpacity>
        )}
        {em.moderationStatus !== 'rejected' && (
          <TouchableOpacity style={styles.btnReject} onPress={() => onReject(em.id)} disabled={loading}>
            <Text style={styles.btnRejectText}>✕ Reject</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── Action Modal (Verify/Reject/Escalate with reason input) ─────────────────
interface ActionModalProps {
  visible: boolean;
  mode: 'verify' | 'reject' | 'escalate' | null;
  onClose: () => void;
  onSubmit: (notes: string, extra?: string) => void;
  loading?: boolean;
}

const ESCALATE_TARGETS = ['Police (100)', 'Fire Brigade (101)', 'Ambulance (102)', 'NDRF', 'District Collector'];

export function ActionModal({ visible, mode, onClose, onSubmit, loading }: ActionModalProps) {
  const [notes, setNotes] = useState('');
  const [target, setTarget] = useState('Police (100)');

  const cfg = {
    verify:   { title: '✅ Verify Incident',   color: Colors.success[500],   placeholder: 'Verification notes (optional)…', btnLabel: 'Confirm Verify' },
    reject:   { title: '❌ Reject Incident',   color: '#EF4444',             placeholder: 'Reason for rejection (required)…', btnLabel: 'Confirm Reject' },
    escalate: { title: '🚨 Escalate Incident', color: Colors.ai[500],        placeholder: 'Escalation context…', btnLabel: 'Escalate Now' },
  }[mode ?? 'verify'];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <View style={[styles.modalHandle, { backgroundColor: cfg?.color }]} />
          <Text style={styles.modalTitle}>{cfg?.title}</Text>

          {mode === 'escalate' && (
            <View style={styles.targetRow}>
              {ESCALATE_TARGETS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.targetChip, target === t && { backgroundColor: Colors.ai[500] }]}
                  onPress={() => setTarget(t)}
                >
                  <Text style={[styles.targetChipText, target === t && { color: '#FFF' }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TextInput
            style={styles.modalInput}
            placeholder={cfg?.placeholder}
            placeholderTextColor={Colors.text.disabled}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />

          <View style={styles.modalBtns}>
            <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalSubmit, { backgroundColor: cfg?.color }]}
              onPress={() => onSubmit(notes, mode === 'escalate' ? target : undefined)}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator size="small" color="#FFF" />
                : <Text style={styles.modalSubmitText}>{cfg?.btnLabel}</Text>}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Search Bar ───────────────────────────────────────────────────────────────
interface SearchBarProps {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}
export function SearchBar({ value, onChangeText, placeholder = 'Search…' }: SearchBarProps) {
  return (
    <View style={styles.searchBar}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.text.disabled}
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')}>
          <Text style={styles.searchClear}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Filter Chips ─────────────────────────────────────────────────────────────
interface FilterChipsProps {
  options: Array<{ key: string | null; label: string }>;
  selected: string | null;
  onSelect: (key: string | null) => void;
  color?: string;
}

export function FilterChips({ options, selected, onSelect, color = Colors.primary[500] }: FilterChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
      {options.map((opt) => (
        <TouchableOpacity
          key={String(opt.key)}
          style={[styles.chip, selected === opt.key && { backgroundColor: color, borderColor: color }]}
          onPress={() => onSelect(opt.key)}
        >
          <Text style={[styles.chipText, selected === opt.key && { color: '#FFF' }]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, count, action, onAction }: {
  title: string; count?: number; action?: string; onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionLeft}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {count !== undefined && (
          <View style={styles.sectionCount}>
            <Text style={styles.sectionCountText}>{count}</Text>
          </View>
        )}
      </View>
      {action && onAction && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Badge
  badge:           { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  dot:             { width: 6, height: 6, borderRadius: 3 },
  badgeText:       { ...TextStyle_Presets.overline, fontSize: 10 },

  // Alert Banner
  alertBanner:     { flexDirection: 'row', alignItems: 'center', padding: 12, borderLeftWidth: 3, borderRadius: Radius.md, marginBottom: 8, gap: 10 },
  alertContent:    { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  alertIcon:       { fontSize: 18, marginTop: 1 },
  alertText:       { flex: 1 },
  alertTitle:      { ...TextStyle_Presets.labelMedium, fontWeight: '700', marginBottom: 2 },
  alertBody:       { ...TextStyle_Presets.caption, color: Colors.text.secondary },
  ackBtn:          { paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderRadius: Radius.sm },
  ackBtnText:      { ...TextStyle_Presets.overline, fontSize: 9 },

  // Stat Card
  statCard:        { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: Spacing[4], flex: 1, minWidth: 90, borderWidth: 1, borderColor: Colors.surface.border },
  statIcon:        { fontSize: 22, marginBottom: 6 },
  statValue:       { ...TextStyle_Presets.numericMedium, fontSize: 26, lineHeight: 30 },
  statLabel:       { ...TextStyle_Presets.overline, color: Colors.text.tertiary, marginTop: 4 },
  statSubtitle:    { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 2 },

  // Chart
  chartCard:       { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: Spacing[4], borderWidth: 1, borderColor: Colors.surface.border },
  chartTitle:      { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary, marginBottom: Spacing[3] },
  barRow:          { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  barLabel:        { ...TextStyle_Presets.caption, color: Colors.text.tertiary, width: 60 },
  barTrack:        { flex: 1, height: 8, backgroundColor: Colors.surface.overlay, borderRadius: 4, overflow: 'hidden' },
  barFill:         { height: '100%', borderRadius: 4 },
  barValue:        { ...TextStyle_Presets.caption, color: Colors.text.secondary, width: 28, textAlign: 'right' },

  // Sparkline
  sparkline:       { flexDirection: 'row', alignItems: 'flex-end' },
  sparkBar:        {},

  // Table
  table:           { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: Colors.surface.border },
  tableHeader:     { backgroundColor: Colors.surface.overlay, paddingVertical: 10 },
  tableHeaderCell: { ...TextStyle_Presets.overline, color: Colors.text.disabled, paddingHorizontal: 10 },
  tableRow:        { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: 8 },
  tableRowAlt:     { backgroundColor: 'rgba(255,255,255,0.02)' },
  tableCell:       { paddingHorizontal: 10, justifyContent: 'center' },
  tableCellText:   { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },
  tableLoading:    { padding: 40, alignItems: 'center', gap: 10 },
  tableLoadingText:{ ...TextStyle_Presets.bodySmall, color: Colors.text.disabled },
  tableEmpty:      { padding: 40, alignItems: 'center' },
  tableEmptyText:  { ...TextStyle_Presets.bodyMedium, color: Colors.text.disabled },

  // Moderation Card
  modCard:         { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: Spacing[4], marginBottom: Spacing[3], borderLeftWidth: 4, borderWidth: 1, borderColor: Colors.surface.border },
  modCardHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  modCardLeft:     { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  modCardEmoji:    { fontSize: 28 },
  modCardType:     { ...TextStyle_Presets.labelMedium, color: Colors.text.primary, fontWeight: '700' },
  modCardUser:     { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 2 },
  modCardBadges:   { gap: 4, alignItems: 'flex-end' },
  modCardDesc:     { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary, lineHeight: 20, marginBottom: 10 },
  modCardMeta:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  modCardMetaText: { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  modCardActions:  { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  btnView:         { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.surface.borderMuted },
  btnViewText:     { ...TextStyle_Presets.buttonSmall, color: Colors.text.secondary },
  btnVerify:       { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: 'rgba(34,197,94,0.15)', borderWidth: 1, borderColor: Colors.success[500] },
  btnVerifyText:   { ...TextStyle_Presets.buttonSmall, color: Colors.success[500] },
  btnEscalate:     { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: 'rgba(139,92,246,0.15)', borderWidth: 1, borderColor: Colors.ai[500] },
  btnEscalateText: { ...TextStyle_Presets.buttonSmall, color: Colors.ai[500] },
  btnReject:       { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: '#EF4444' },
  btnRejectText:   { ...TextStyle_Presets.buttonSmall, color: '#EF4444' },

  // Modal
  modalOverlay:    { flex: 1, backgroundColor: Colors.surface.scrim, justifyContent: 'flex-end' },
  modalSheet:      { backgroundColor: Colors.surface.overlay, borderTopLeftRadius: Radius['3xl'], borderTopRightRadius: Radius['3xl'], padding: 24, paddingBottom: 40 },
  modalHandle:     { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle:      { ...TextStyle_Presets.h4, color: Colors.text.primary, marginBottom: 16 },
  modalInput:      { backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 14, color: Colors.text.primary, ...TextStyle_Presets.bodySmall, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: Colors.surface.border },
  targetRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  targetChip:      { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.surface.raised, borderWidth: 1, borderColor: Colors.surface.borderMuted },
  targetChipText:  { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },
  modalBtns:       { flexDirection: 'row', gap: 12, marginTop: 16 },
  modalCancel:     { flex: 1, padding: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.surface.borderMuted, alignItems: 'center' },
  modalCancelText: { ...TextStyle_Presets.buttonMedium, color: Colors.text.secondary },
  modalSubmit:     { flex: 2, padding: 14, borderRadius: Radius.lg, alignItems: 'center' },
  modalSubmitText: { ...TextStyle_Presets.buttonMedium, color: '#FFF' },

  // Search
  searchBar:       { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: Colors.surface.border, gap: 8 },
  searchIcon:      { fontSize: 16 },
  searchInput:     { flex: 1, ...TextStyle_Presets.bodySmall, color: Colors.text.primary },
  searchClear:     { ...TextStyle_Presets.caption, color: Colors.text.disabled, paddingHorizontal: 4 },

  // Chips
  chipsRow:        { flexGrow: 0 },
  chip:            { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surface.raised, borderWidth: 1, borderColor: Colors.surface.border, marginRight: 8 },
  chipText:        { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },

  // Section header
  sectionHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[3] },
  sectionLeft:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle:    { ...TextStyle_Presets.h5, color: Colors.text.primary },
  sectionCount:    { backgroundColor: Colors.primary[600], borderRadius: Radius.full, minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  sectionCountText:{ ...TextStyle_Presets.overline, color: '#FFF', fontSize: 10 },
  sectionAction:   { ...TextStyle_Presets.labelSmall, color: Colors.primary[400] },
});
