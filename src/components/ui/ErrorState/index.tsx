import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { Button } from '../Button';

export type ErrorStateType = 'generic' | 'network' | 'not_found' | 'server' | 'permission';

export interface ErrorStateProps {
  type?:    ErrorStateType;
  title?:   string;
  message?: string;
  onRetry?: () => void;
  onBack?:  () => void;
  icon?:    React.ReactNode;
  style?:   StyleProp<ViewStyle>;
  testID?:  string;
}

const PRESETS: Record<ErrorStateType, { emoji: string; title: string; message: string }> = {
  generic:    { emoji: '\u26A0', title: 'Something went wrong',  message: 'An unexpected error occurred. Please try again.'              },
  network:    { emoji: '\uD83D\uDCE1', title: 'Connection failed',    message: 'Check your internet connection and try again.'               },
  not_found:  { emoji: '\uD83D\uDD0D', title: 'Not found',            message: 'The page or resource you are looking for does not exist.'    },
  server:     { emoji: '\uD83D\uDDA5', title: 'Server error',         message: 'Our systems are experiencing issues. We are working on it.'  },
  permission: { emoji: '\uD83D\uDD12', title: 'Access denied',        message: 'You do not have permission to view this content.'            },
};

export const ErrorState = React.memo(function ErrorState({
  type    = 'generic',
  title,
  message,
  onRetry,
  onBack,
  icon,
  style,
  testID,
}: ErrorStateProps) {
  const preset         = PRESETS[type];
  const displayTitle   = title   ?? preset.title;
  const displayMessage = message ?? preset.message;

  return (
    <View
      style={[styles.container, style]}
      accessible
      accessibilityLabel={`Error: ${displayTitle}. ${displayMessage}`}
      accessibilityRole="alert"
      testID={testID}
    >
      <View style={styles.iconBg}>
        {icon ? icon : <Text style={styles.emoji}>{preset.emoji}</Text>}
      </View>

      <View style={styles.textGroup}>
        <Text style={styles.title}>{displayTitle}</Text>
        <Text style={styles.message}>{displayMessage}</Text>
      </View>

      <View style={styles.actions}>
        {onRetry && (
          <Button label="Try Again" onPress={onRetry} variant="primary" size="md" />
        )}
        {onBack && (
          <Button label="Go Back" onPress={onBack} variant="outline" size="md" />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems:        'center',
    justifyContent:    'center',
    paddingVertical:   SemanticSpacing.insetXL * 2,
    paddingHorizontal: SemanticSpacing.insetXL,
    gap:               20,
  },
  iconBg: {
    width:           80,
    height:          80,
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: Colors.state.emergencyBg,
    borderWidth:     1,
    borderColor:     Colors.emergency[700],
    borderRadius:    Radius.full,
  },
  emoji:     { fontSize: 36, textAlign: 'center' },
  textGroup: { alignItems: 'center', gap: 8 },
  title:     { ...TextStyle_Presets.h4, color: Colors.text.primary,   textAlign: 'center' },
  message:   { ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary, textAlign: 'center', lineHeight: 22 },
  actions:   { gap: 10, alignItems: 'center', marginTop: 8 },
});
