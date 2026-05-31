import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { AuthService } from '@/api/services/auth.service';
import { ROLE_HOME_ROUTES } from '@/constants/roles.constants';
import type { UserRole } from '@/types/auth.types';

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const { phone, role } = useLocalSearchParams<{ phone: string; role: UserRole }>();
  const [otp, setOtp]       = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const inputRef = useRef<TextInput>(null);

  // Shake animation on error
  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  useEffect(() => {
    inputRef.current?.focus();
    const interval = setInterval(() => {
      setResendTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-submit when OTP is complete
  useEffect(() => {
    if (otp.length === OTP_LENGTH) handleVerify(otp);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  function shake() {
    shakeX.value = withSequence(
      withTiming(-8,  { duration: 50 }),
      withTiming(8,   { duration: 50 }),
      withTiming(-6,  { duration: 50 }),
      withTiming(6,   { duration: 50 }),
      withTiming(0,   { duration: 50 }),
    );
  }

  async function handleVerify(code: string) {
    if (code.length < OTP_LENGTH) return;
    setLoading(true);
    setError('');
    try {
      await AuthService.verifyOTP(phone!, code);
      const target = ROLE_HOME_ROUTES[role ?? 'citizen'];
      router.replace(target as never);
    } catch (e: any) {
      setError(e?.message === 'INVALID_OTP' ? 'Incorrect OTP. Try again.' : 'Verification failed.');
      setOtp('');
      shake();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendTimer > 0) return;
    setResendTimer(30);
    setError('');
    await AuthService.sendOTP(phone!).catch(() => {});
  }

  // Render OTP digit boxes
  const digits = otp.padEnd(OTP_LENGTH, ' ').split('');

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>

        {/* Header */}
        <TouchableOpacity onPress={() => router.back()} style={styles.back} testID="otp-back">
          <Text style={styles.backText}>{'\u2190 Back'}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.sub}>
          Code sent to <Text style={styles.phone}>{phone}</Text>
        </Text>
        <Text style={styles.devHint}>{'DEV OTP: 123456 (citizen) | 000000 (admin)'}</Text>

        {/* OTP Box */}
        <Animated.View style={[styles.otpRow, shakeStyle]}>
          {digits.map((d, i) => (
            <View
              key={i}
              style={[
                styles.otpBox,
                i === otp.length && styles.otpBoxActive,
                error && styles.otpBoxError,
              ]}
            >
              <Text style={styles.otpDigit}>{d.trim()}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Hidden real input */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={otp}
          onChangeText={(t) => { setOtp(t.replace(/\D/g, '').slice(0, OTP_LENGTH)); setError(''); }}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          testID="otp-input"
          caretHidden
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Loading indicator */}
        {loading && <Text style={styles.verifying}>Verifying...</Text>}

        {/* Resend */}
        <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0} testID="resend-otp">
          <Text style={[styles.resend, resendTimer > 0 && styles.resendDisabled]}>
            {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:      { flex: 1, backgroundColor: Colors.surface.bg },
  container: { flex: 1, paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 60 },
  back:      { marginBottom: 32 },
  backText:  { ...TextStyle_Presets.bodyMedium, color: Colors.primary[400] },
  title:     { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 8 },
  sub:       { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, marginBottom: 4 },
  phone:     { color: Colors.primary[400] },
  devHint:   { ...TextStyle_Presets.caption, color: Colors.warning[400], marginBottom: 36,
               backgroundColor: Colors.state.warningBg, padding: 8, borderRadius: 8, textAlign: 'center' },
  otpRow:    { flexDirection: 'row', gap: 10, marginBottom: 20, justifyContent: 'center' },
  otpBox: {
    width: 48, height: 56, borderRadius: Radius.md,
    backgroundColor: Colors.surface.raised, borderWidth: 1.5,
    borderColor: Colors.surface.border, alignItems: 'center', justifyContent: 'center',
  },
  otpBoxActive: { borderColor: Colors.primary[500] },
  otpBoxError:  { borderColor: Colors.emergency[500] },
  otpDigit:     { ...TextStyle_Presets.h3, color: Colors.white },
  hiddenInput:  { position: 'absolute', opacity: 0, width: 0, height: 0 },
  errorText:    { ...TextStyle_Presets.bodySmall, color: Colors.emergency[400], textAlign: 'center', marginBottom: 12 },
  verifying:    { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary, textAlign: 'center', marginBottom: 12 },
  resend:       { ...TextStyle_Presets.bodyMedium, color: Colors.primary[400], textAlign: 'center', marginTop: 8 },
  resendDisabled: { color: Colors.text.disabled },
});
