/**
 * PAHAL Citizen — Profile
 * Shows user info, stats, quick settings, and logout.
 */
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Switch, Modal, Pressable, TextInput,
} from 'react-native';
import { router } from 'expo-router';

import { Colors }            from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Spacing, Radius }   from '@/theme/spacing';
import { useAuthStore }      from '@/store/auth.store';
import { ROUTES }            from '@/constants/routes.constants';

const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  citizen:   { label: 'Citizen',   color: '#3B82F6', bg: 'rgba(59,130,246,0.12)',  emoji: '👤' },
  volunteer: { label: 'Volunteer', color: '#22C55E', bg: 'rgba(34,197,94,0.12)',   emoji: '🤝' },
  ngo:       { label: 'NGO',       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)',  emoji: '🏢' },
  admin:     { label: 'Admin',     color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)', emoji: '🛡️' },
};

// ─── Row component ────────────────────────────────────────────────────────────
function ProfileRow({
  icon, label, value, onPress, danger, toggle, toggleValue, onToggle,
}: {
  icon: string; label: string; value?: string;
  onPress?: () => void; danger?: boolean;
  toggle?: boolean; toggleValue?: boolean; onToggle?: (v: boolean) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      testID={`profile-row-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={[styles.rowLabel, danger && { color: '#EF4444' }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value && <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>}
        {toggle ? (
          <Switch
            value={toggleValue}
            onValueChange={onToggle}
            trackColor={{ false: Colors.surface.border, true: Colors.primary[600] }}
            thumbColor="#FFF"
          />
        ) : (
          onPress && <Text style={styles.rowChevron}>›</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const [locationOn,  setLocationOn]  = useState(true);
  const [alertsOn,    setAlertsOn]    = useState(true);
  const [biometricOn, setBiometricOn] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editName,    setEditName]    = useState(user?.name ?? '');

  const roleCfg = ROLE_CONFIG[user?.role ?? 'citizen'] ?? ROLE_CONFIG.citizen;

  function handleLogout() {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of PAHAL?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace(ROUTES.AUTH_LOGIN as any);
          },
        },
      ],
    );
  }

  // Derive initials from name
  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Avatar + Name ── */}
      <View style={styles.heroSection}>
        <View style={[styles.avatar, { backgroundColor: roleCfg.bg, borderColor: roleCfg.color }]}>
          <Text style={[styles.avatarText, { color: roleCfg.color }]}>{initials}</Text>
        </View>

        <Text style={styles.userName}>{user?.name ?? 'PAHAL User'}</Text>
        <Text style={styles.userPhone}>{user?.phone ?? '—'}</Text>

        <View style={[styles.rolePill, { backgroundColor: roleCfg.bg, borderColor: roleCfg.color }]}>
          <Text style={styles.rolePillEmoji}>{roleCfg.emoji}</Text>
          <Text style={[styles.rolePillText, { color: roleCfg.color }]}>{roleCfg.label}</Text>
        </View>

        {user?.isVerified && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✅ Verified Account</Text>
          </View>
        )}
      </View>

      {/* ── Stats ── */}
      <View style={styles.statsRow}>
        {[
          { label: 'Reports',    value: '2',   icon: '📋' },
          { label: 'Resolved',   value: '1',   icon: '✅' },
          { label: 'Since',      value: '2024', icon: '📅' },
        ].map((s) => (
          <View key={s.label} style={styles.statBox}>
            <Text style={styles.statIcon}>{s.icon}</Text>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Account ── */}
      <Text style={styles.sectionLabel}>ACCOUNT</Text>
      <View style={styles.card}>
        <ProfileRow icon="✏️" label="Edit Name"    value={user?.name}        onPress={() => setEditVisible(true)} />
        <ProfileRow icon="📱" label="Phone"         value={user?.phone ?? '—'} />
        <ProfileRow icon="📧" label="Email"         value={user?.email ?? '—'} />
        <ProfileRow icon="🔑" label="Change Role"   onPress={() => router.push(ROUTES.AUTH_LOGIN as any)} />
      </View>

      {/* ── Preferences ── */}
      <Text style={styles.sectionLabel}>PREFERENCES</Text>
      <View style={styles.card}>
        <ProfileRow icon="📍" label="Location Sharing" toggle toggleValue={locationOn}  onToggle={setLocationOn} />
        <ProfileRow icon="🔔" label="Push Alerts"      toggle toggleValue={alertsOn}    onToggle={setAlertsOn} />
        <ProfileRow icon="🔒" label="Biometric Login"  toggle toggleValue={biometricOn} onToggle={setBiometricOn} />
      </View>

      {/* ── App ── */}
      <Text style={styles.sectionLabel}>APP</Text>
      <View style={styles.card}>
        <ProfileRow icon="🌐" label="Language"      value="English (India)" onPress={() => {}} />
        <ProfileRow icon="📜" label="Terms of Service"                       onPress={() => {}} />
        <ProfileRow icon="🔐" label="Privacy Policy"                         onPress={() => {}} />
        <ProfileRow icon="⭐" label="Rate PAHAL"                              onPress={() => {}} />
        <ProfileRow icon="💬" label="Help & Support"                         onPress={() => {}} />
      </View>

      {/* ── Danger zone ── */}
      <Text style={styles.sectionLabel}>SESSION</Text>
      <View style={styles.card}>
        <ProfileRow icon="🚪" label="Sign Out" onPress={handleLogout} danger />
      </View>

      {/* Version */}
      <Text style={styles.version}>PAHAL v1.0.0 · AI Emergency Platform</Text>

      {/* ── Edit Name Modal ── */}
      <Modal visible={editVisible} transparent animationType="slide" onRequestClose={() => setEditVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setEditVisible(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Edit Name</Text>
            <TextInput
              style={styles.sheetInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your full name"
              placeholderTextColor={Colors.text.disabled}
              autoCapitalize="words"
              autoFocus
              testID="edit-name-input"
            />
            <TouchableOpacity
              style={styles.sheetBtn}
              onPress={() => {
                // In production this would call updateUser API
                setEditVisible(false);
              }}
              testID="edit-name-save"
            >
              <Text style={styles.sheetBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: Colors.surface.bg },
  content: { paddingBottom: 100 },

  heroSection: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: Spacing[6],
    paddingHorizontal: Spacing[4],
  },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, marginBottom: 16,
  },
  avatarText:   { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  userName:     { ...TextStyle_Presets.h3, color: Colors.text.primary, marginBottom: 4 },
  userPhone:    { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled, marginBottom: 12 },
  rolePill:     { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1, marginBottom: 10 },
  rolePillEmoji:{ fontSize: 16 },
  rolePillText: { ...TextStyle_Presets.labelMedium, fontWeight: '700' },
  verifiedBadge:{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: Colors.success[700] },
  verifiedText: { ...TextStyle_Presets.caption, color: Colors.success[400] },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[5],
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.surface.border,
    overflow: 'hidden',
  },
  statBox:   { flex: 1, alignItems: 'center', paddingVertical: Spacing[4] },
  statIcon:  { fontSize: 22, marginBottom: 4 },
  statValue: { ...TextStyle_Presets.numericMedium, color: Colors.text.primary, fontSize: 22 },
  statLabel: { ...TextStyle_Presets.overline, color: Colors.text.disabled, marginTop: 2 },

  sectionLabel: {
    ...TextStyle_Presets.overline,
    color: Colors.text.disabled,
    marginHorizontal: Spacing[4],
    marginBottom: 8,
    marginTop: Spacing[4],
    letterSpacing: 1.5,
  },
  card: {
    marginHorizontal: Spacing[4],
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.surface.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface.divider,
  },
  rowIcon:    { fontSize: 18, width: 28, marginRight: 4 },
  rowLabel:   { ...TextStyle_Presets.bodyMedium, color: Colors.text.primary, flex: 1 },
  rowRight:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowValue:   { ...TextStyle_Presets.bodySmall, color: Colors.text.disabled, maxWidth: 130 },
  rowChevron: { ...TextStyle_Presets.h4, color: Colors.text.disabled, marginLeft: 4 },

  version: {
    ...TextStyle_Presets.caption,
    color: Colors.text.disabled,
    textAlign: 'center',
    marginTop: Spacing[6],
    fontSize: 11,
    letterSpacing: 0.5,
  },

  // Modal
  overlay:      { flex: 1, backgroundColor: Colors.surface.scrim, justifyContent: 'flex-end' },
  sheet:        { backgroundColor: Colors.surface.overlay, borderTopLeftRadius: Radius['3xl'], borderTopRightRadius: Radius['3xl'], padding: 24, paddingBottom: 44 },
  sheetHandle:  { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surface.borderMuted, alignSelf: 'center', marginBottom: 20 },
  sheetTitle:   { ...TextStyle_Presets.h4, color: Colors.text.primary, marginBottom: 16 },
  sheetInput:   { backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 14, color: Colors.text.primary, ...TextStyle_Presets.bodyMedium, borderWidth: 1, borderColor: Colors.surface.border, marginBottom: 16 },
  sheetBtn:     { backgroundColor: Colors.primary[600], borderRadius: Radius.lg, height: 50, alignItems: 'center', justifyContent: 'center' },
  sheetBtnText: { ...TextStyle_Presets.buttonMedium, color: '#FFF' },
});
