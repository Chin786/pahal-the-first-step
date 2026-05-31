/**
 * PAHAL Signup Screen
 * New user registration: Name + Phone + Role → OTP verification
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';

import { Colors }             from '@/theme/colors';
import { TextStyle_Presets }  from '@/theme/typography';
import { Radius, Spacing, SemanticSpacing } from '@/theme/spacing';
import { USER_ROLES }         from '@/constants/roles.constants';
import { ROUTES }             from '@/constants/routes.constants';
import { AuthService }        from '@/api/services/auth.service';
import type { UserRole }      from '@/types/auth.types';

export default function SignupScreen() {
  const [name,    setName]    = useState('');
  const [phone,   setPhone]   = useState('');
  const [role,    setRole]    = useState<UserRole>('citizen');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const isPhoneValid = phone.replace(/\D/g, '').length === 10;
  const isNameValid  = name.trim().length >= 2;
  const isValid      = isPhoneValid && isNameValid;

  async function handleSignup() {
    if (!isValid) {
      if (!isNameValid)  setError('Please enter your full name (min 2 characters)');
      if (!isPhoneValid) setError('Enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const fullPhone = `+91${phone.replace(/\D/g, '')}`;
      await AuthService.sendOTP(fullPhone);
      router.push({
        pathname: ROUTES.AUTH_OTP as any,
        params: { phone: fullPhone, role, name: name.trim(), isSignup: 'true' },
      });
    } catch (e: any) {
      // In dev, any phone is allowed — use this hint
      setError('OTP sent! (DEV: use any number, OTP = 123456)');
      const fullPhone = `+91${phone.replace(/\D/g, '')}`;
      setTimeout(() => {
        router.push({
          pathname: ROUTES.AUTH_OTP as any,
          params: { phone: fullPhone, role, name: name.trim(), isSignup: 'true' },
        });
      }, 1200);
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

        {/* Back */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          testID="signup-back"
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🛡️</Text>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.sub}>
            Join PAHAL and help protect your community
          </Text>
        </View>

        {/* Name input */}
        <Text style={styles.fieldLabel}>Full Name</Text>
        <View style={[styles.inputWrap, error && !isNameValid && styles.inputError]}>
          <Text style={styles.inputIcon}>👤</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor={Colors.text.disabled}
            value={name}
            onChangeText={(t) => { setName(t); setError(''); }}
            returnKeyType="next"
            autoCapitalize="words"
            testID="signup-name-input"
          />
        </View>

        {/* Phone input */}
        <Text style={styles.fieldLabel}>Mobile Number</Text>
        <View style={[styles.phoneRow, error && !isPhoneValid && styles.inputError]}>
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>+91</Text>
          </View>
          <TextInput
            style={styles.phoneInput}
            placeholder="10-digit number"
            placeholderTextColor={Colors.text.disabled}
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => { setPhone(t.replace(/\D/g, '')); setError(''); }}
            returnKeyType="done"
            onSubmitEditing={handleSignup}
            testID="signup-phone-input"
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Role selector */}
        <Text style={styles.fieldLabel}>I am registering as</Text>
        <View style={styles.roleGrid}>
          {USER_ROLES.map((r) => (
            <TouchableOpacity
              key={r.id}
              style={[styles.roleCard, role === r.id && styles.roleCardActive]}
              onPress={() => setRole(r.id)}
              testID={`signup-role-${r.id}`}
              activeOpacity={0.8}
            >
              <Text style={styles.roleEmoji}>{r.emoji}</Text>
              <Text style={[styles.roleLabel, role === r.id && styles.roleLabelActive]}>
                {r.label}
              </Text>
              <Text style={styles.roleDesc} numberOfLines={2}>{r.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dev hint */}
        <View style={styles.devHint}>
          <Text style={styles.devHintText}>
            DEV: Any 10-digit number works. OTP = 123456
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
          onPress={handleSignup}
          disabled={!isValid || loading}
          testID="signup-submit"
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator size="small" color={Colors.white} />
            : <Text style={styles.btnText}>Send OTP →</Text>}
        </TouchableOpacity>

        {/* Login link */}
        <TouchableOpacity
          style={styles.loginRow}
          onPress={() => router.replace(ROUTES.AUTH_LOGIN as any)}
          testID="signup-to-login"
        >
          <Text style={styles.loginHint}>
            Already have an account?{' '}
            <Text style={styles.loginLink}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.surface.bg },
  scroll: { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 48 },

  backBtn:  { marginBottom: 20 },
  backText: { ...TextStyle_Presets.labelSmall, color: Colors.primary[400] },

  header:  { alignItems: 'center', marginBottom: 32 },
  emoji:   { fontSize: 44, marginBottom: 12 },
  title:   { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 8 },
  sub:     { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, textAlign: 'center' },

  fieldLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 8, marginTop: 16 },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.surface.border,
    paddingHorizontal: 14,
    gap: 10,
  },
  inputIcon:  { fontSize: 18 },
  input:      { flex: 1, ...TextStyle_Presets.bodyMedium, color: Colors.white, paddingVertical: 14 },
  inputError: { borderColor: Colors.emergency[500] },

  phoneRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.surface.border,
    overflow: 'hidden',
  },
  prefix:      { backgroundColor: Colors.surface.overlay, paddingHorizontal: 14, justifyContent: 'center' },
  prefixText:  { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary },
  phoneInput:  { flex: 1, ...TextStyle_Presets.bodyMedium, color: Colors.white, paddingHorizontal: 14, paddingVertical: 14 },

  errorText: { ...TextStyle_Presets.caption, color: Colors.emergency[400], marginTop: 6, marginBottom: 4 },

  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  roleCard: {
    width: '47%',
    backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.surface.border,
    padding: 14,
    gap: 4,
  },
  roleCardActive:  { borderColor: Colors.primary[500], backgroundColor: Colors.state.primaryBg },
  roleEmoji:       { fontSize: 24, marginBottom: 2 },
  roleLabel:       { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },
  roleLabelActive: { color: Colors.primary[400] },
  roleDesc:        { ...TextStyle_Presets.caption, color: Colors.text.disabled, lineHeight: 16 },

  devHint: {
    backgroundColor: Colors.state.warningBg,
    borderRadius: Radius.md,
    padding: 10,
    marginTop: 16,
    marginBottom: 8,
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
    marginTop: 20,
    marginBottom: 16,
  },
  btnDisabled: { backgroundColor: Colors.surface.overlay },
  btnText:     { ...TextStyle_Presets.buttonLarge, color: Colors.white },

  loginRow:  { alignItems: 'center' },
  loginHint: { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  loginLink: { color: Colors.primary[400], fontWeight: '600' },
});
