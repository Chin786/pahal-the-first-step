import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';

export type AlertVariant = 'info' | 'success' | 'warning' | 'emergency' | 'ai';

export interface AlertProps {
  title?:      string;
  message:     string;
  variant?:    AlertVariant;
  onDismiss?:  () => void;
  action?:     { label: string; onPress: () => void };
  icon?:       React.ReactNode;
  style?:      StyleProp<ViewStyle>;
  testID?:     string;
}

const VARIANT_CONFIG: Record<AlertVariant, {
  bg: string;
  border: string;
  titleColor: string;
  msgColor: string;
  dot: string;
}> = {
  info:      { bg: Colors.state.infoBg,      border: Colors.info[500],      titleColor: Colors.info[300],      msgColor: Colors.text.secondary, dot: Colors.info[500]      },
  success:   { bg: Colors.state.successBg,   border: Colors.success[500],   titleColor: Colors.success[300],   msgColor: Colors.text.secondary, dot: Colors.success[500]   },
  warning:   { bg: Colors.state.warningBg,   border: Colors.warning[500],   titleColor: Colors.warning[300],   msgColor: Colors.text.secondary, dot: Colors.warning[500]   },
  emergency: { bg: Colors.state.emergencyBg, border: Colors.emergency[500], titleColor: Colors.emergency[300], msgColor: Colors.text.secondary, dot: Colors.emergency[500] },
  ai:        { bg: Colors.state.aiBg,        border: Colors.ai[500],        titleColor: Colors.ai[300],        msgColor: Colors.text.secondary, dot: Colors.ai[500]        },
};

export const Alert = React.memo(function Alert({
  title,
  message,
  variant   = 'info',
  onDismiss,
  action,
  icon,
  style,
  testID,
}: AlertProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: config.bg, borderLeftColor: config.border },
        style,
      ]}
      accessible
      accessibilityRole="alert"
      accessibilityLabel={`${variant} alert: ${title ?? ''} ${message}`}
      testID={testID}
    >
      <View style={styles.header}>
        <View style={styles.leftRow}>
          {icon ? (
            <View style={styles.icon}>{icon}</View>
          ) : (
            <View style={[styles.dot, { backgroundColor: config.dot }]} />
          )}
          <View style={styles.textGroup}>
            {title && (
              <Text style={[styles.title, { color: config.titleColor }]}>
                {title}
              </Text>
            )}
            <Text style={[styles.message, { color: config.msgColor }]}>
              {message}
            </Text>
          </View>
        </View>
        {onDismiss && (
          <TouchableOpacity
            onPress={onDismiss}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Dismiss alert"
            accessibilityRole="button"
          >
            <Text style={styles.dismiss}>x</Text>
          </TouchableOpacity>
        )}
      </View>
      {action && (
        <TouchableOpacity
          onPress={action.onPress}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <Text style={[styles.action, { color: config.border }]}>
            {action.label} &rarr;
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius:    Radius.lg,
    borderLeftWidth: 3,
    padding:         SemanticSpacing.insetMD,
    gap:             8,
  },
  header:    { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  leftRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  icon:      { marginTop: 2 },
  dot:       { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  textGroup: { flex: 1, gap: 3 },
  title:     { ...TextStyle_Presets.labelMedium },
  message:   { ...TextStyle_Presets.bodySmall },
  dismiss:   { color: Colors.text.tertiary, fontSize: 13, fontWeight: '700' },
  action:    { ...TextStyle_Presets.labelSmall, marginTop: 4, marginLeft: 18 },
});