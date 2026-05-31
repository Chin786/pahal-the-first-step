import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { USER_ROLES } from '@/constants/roles.constants';
import type { UserRole } from '@/types/auth.types';
import { AuthService } from '@/api/services/auth.service';

export default function LoginScreen() {
  const [phone, setPhone]       = useState('');
  const [role, setRole]         = useState<UserRole>('citizen');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const isValid = phone.replace(/\D/g, '').length === 10;

  async function handleSendOTP() {
    if (!isValid) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const fullPhone = `+91${phone.replace(/\D/g, '')}`;
      await AuthService.sendOTP(fullPhone);
      router.push({ pathname: '/(auth)/otp', params: { phone: fullPhone, role } });
    } catch (e: any) {
      setError(e?.message === 'USER_NOT_FOUND'
        ? 'Phone not registered. Use +919876543210 (citizen) or +919999000001 (admin).'
        : 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>{'\uD83D\uDEA8'}</Text>
          <Text style={styles.title}>Sign in to PAHAL</Text>
          <Text style={styles.sub}>Select your role and enter your mobile number</Text>
        </View>

        {/* Role Selector */}
        <Text style={styles.sectionLabel}>I am a</Text>
        <View style={styles.roleGrid}>
          {USER_ROLES.map((r) => (
            <TouchableOpacity
              key={r.id}
              style={[styles.roleCard, role === r.id && styles.roleCardActive]}
              onPress={() => setRole(r.id)}
              testID={`role-${r.id}`}
              activeOpacity={0.8}
            >
              <Text style={styles.roleEmoji}>{r.emoji}</Text>
              <Text style={[styles.roleLabel, role === r.id && styles.roleLabelActive]}>{r.label}</Text>
              <Text style={styles.roleDesc}>{r.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Phone Input */}
        <Text style={styles.sectionLabel}>Mobile Number</Text>
        <View style={[styles.phoneRow, error ? styles.phoneRowError : null]}>
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>+91</Text>
          </View>
          <TextInput
            style={styles.phoneInput}
            placeholder="Enter 10-digit number"
            placeholderTextColor={Colors.text.disabled}
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => { setPhone(t.replace(/\D/g, '')); setError(''); }}
            testID="phone-input"
            returnKeyType="done"
            onSubmitEditing={handleSendOTP}
          />
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Dev hint */}
        <View style={styles.devHint}>
          <Text style={styles.devHintText}>
            {'DEV: Use 9876543210 (citizen) | 9999000001 (admin)'}
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
          onPress={handleSendOTP}
          disabled={!isValid || loading}
          testID="send-otp-button"
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.terms}>
          By continuing you agree to our{' '}
          <Text style={styles.link}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.link}>Privacy Policy</Text>
        </Text>

        {/* Signup link */}
        <TouchableOpacity
          style={styles.signupRow}
          onPress={() => router.push('/(auth)/signup' as any)}
          testID="login-to-signup"
        >
          <Text style={styles.signupHint}>
            New to PAHAL?{' '}
            <Text style={styles.link}>Create account →</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.surface.bg },
  scroll: { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 60, paddingBottom: 40 },

  header:    { alignItems: 'center', marginBottom: 32 },
  emoji:     { fontSize: 44, marginBottom: 12 },
  title:     { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 6 },
  sub:       { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, textAlign: 'center' },

  sectionLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 10, marginTop: 8 },

  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  roleCard: {
    width: '47%',
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.surface.border,
    padding: 14,
    gap: 4,
  },
  roleCardActive: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.state.primaryBg,
  },
  roleEmoji:      { fontSize: 24, marginBottom: 2 },
  roleLabel:      { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },
  roleLabelActive:{ color: Colors.primary[400] },
  roleDesc:       { ...TextStyle_Presets.caption, color: Colors.text.disabled, lineHeight: 16 },

  phoneRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.surface.border,
    overflow: 'hidden',
    marginBottom: 4,
  },
  phoneRowError: { borderColor: Colors.emergency[500] },
  prefix:        { backgroundColor: Colors.surface.overlay, paddingHorizontal: 14, justifyContent: 'center' },
  prefixText:    { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary },
  phoneInput:    { flex: 1, ...TextStyle_Presets.bodyMedium, color: Colors.white, paddingHorizontal: 14, paddingVertical: 14 },
  errorText:     { ...TextStyle_Presets.caption, color: Colors.emergency[400], marginBottom: 8 },

  devHint: {
    backgroundColor: Colors.state.warningBg,
    borderRadius: Radius.md,
    padding: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.warning[700],
  },
  devHintText: { ...TextStyle_Presets.caption, color: Colors.warning[400], textAlign: 'center' },

  btn: {
    height: 54,
    backgroundColor: Colors.primary[600],
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnDisabled: { backgroundColor: Colors.surface.overlay },
  btnText:     { ...TextStyle_Presets.buttonLarge, color: Colors.white },

  terms:      { ...TextStyle_Presets.caption, color: Colors.text.disabled, textAlign: 'center' },
  link:        { color: Colors.primary[400] },
  signupRow:   { marginTop: 14, alignItems: 'center' },
  signupHint:  { ...TextStyle_Presets.caption, color: Colors.text.disabled },
});
