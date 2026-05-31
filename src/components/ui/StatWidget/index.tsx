import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue,
  withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';

export type StatVariant = 'default' | 'emergency' | 'success' | 'warning' | 'ai' | 'info';
export type TrendDir    = 'up' | 'down' | 'neutral';

export interface StatWidgetProps {
  label:         string;
  value:         string | number;
  subValue?:     string;
  trend?:        TrendDir;
  trendLabel?:   string;
  variant?:      StatVariant;
  icon?:         React.ReactNode;
  live?:         boolean;
  style?:        StyleProp<ViewStyle>;
  testID?:       string;
}

const VARIANT_STYLES: Record<StatVariant, { bg: string; border: string; valueColor: string }> = {
  default:   { bg: Colors.surface.base,          border: Colors.surface.border,     valueColor: Colors.text.primary       },
  emergency: { bg: Colors.state.emergencyBg,      border: Colors.emergency[700],     valueColor: Colors.emergency[400]     },
  success:   { bg: Colors.state.successBg,        border: Colors.success[700],       valueColor: Colors.success[400]       },
  warning:   { bg: Colors.state.warningBg,        border: Colors.warning[700],       valueColor: Colors.warning[400]       },
  ai:        { bg: Colors.state.aiBg,             border: Colors.ai[700],            valueColor: Colors.ai[400]            },
  info:      { bg: Colors.state.infoBg,           border: Colors.info[700],          valueColor: Colors.info[400]          },
};

const TREND_COLORS: Record<TrendDir, string> = {
  up:      Colors.success[400],
  down:    Colors.emergency[400],
  neutral: Colors.text.tertiary,
};

const TREND_ICONS: Record<TrendDir, string> = {
  up:      '↑',
  down:    '↓',
  neutral: '→',
};

export const StatWidget = React.memo(function StatWidget({
  label,
  value,
  subValue,
  trend,
  trendLabel,
  variant  = 'default',
  icon,
  live     = false,
  style,
  testID,
}: StatWidgetProps) {
  const cfg = VARIANT_STYLES[variant];

  // Live pulse
  const livePulse = useSharedValue(1);
  React.useEffect(() => {
    if (live) {
      livePulse.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 800 }),
          withTiming(1.0, { duration: 800 }),
        ),
        -1,
        false,
      );
    }
  }, [live, livePulse]);
  const liveStyle = useAnimatedStyle(() => ({ opacity: livePulse.value }));

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: cfg.bg, borderColor: cfg.border },
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${value}${trendLabel ? `, ${trendLabel}` : ''}`}
      testID={testID}
    >
      {/* Header row */}
      <View style={styles.header}>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
        <View style={styles.headerRight}>
          {live && (
            <Animated.View style={[styles.liveDot, liveStyle]} />
          )}
          {icon && <View style={styles.icon}>{icon}</View>}
        </View>
      </View>

      {/* Value */}
      <Text style={[styles.value, { color: cfg.valueColor }]}>
        {value}
      </Text>

      {/* Sub value */}
      {subValue && (
        <Text style={styles.subValue}>{subValue}</Text>
      )}

      {/* Trend */}
      {trend && trendLabel && (
        <View style={styles.trendRow}>
          <Text style={[styles.trendIcon, { color: TREND_COLORS[trend] }]}>
            {TREND_ICONS[trend]}
          </Text>
          <Text style={[styles.trendLabel, { color: TREND_COLORS[trend] }]}>
            {trendLabel}
          </Text>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius:    Radius.xl,
    borderWidth:     1,
    padding:         SemanticSpacing.insetLG,
    gap:             8,
    ...Shadows.sm,
  },
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label:    { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, flex: 1 },
  icon:     { opacity: 0.7 },
  liveDot: {
    width:           7,
    height:          7,
    borderRadius:    Radius.full,
    backgroundColor: Colors.emergency[500],
  },

  value:    { ...TextStyle_Presets.numericMedium, color: Colors.text.primary },
  subValue: { ...TextStyle_Presets.bodyXS, color: Colors.text.tertiary },

  trendRow:   { flexDirection: 'row', alignItems: 'center', gap: 3 },
  trendIcon:  { ...TextStyle_Presets.labelSmall },
  trendLabel: { ...TextStyle_Presets.caption },
});
