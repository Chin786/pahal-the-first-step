import React from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, ViewStyle, StyleProp,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import type { EmergencyIncident } from '@/types/emergency.types';
import { EMERGENCY_TYPES, EMERGENCY_SEVERITY, EMERGENCY_STATUS } from '@/constants/emergency.constants';

interface IncidentCardProps {
  incident:  EmergencyIncident;
  onPress?:  () => void;
  compact?:  boolean;
  style?:    StyleProp<ViewStyle>;
  testID?:   string;
}

export const IncidentCard = React.memo(function IncidentCard({
  incident,
  onPress,
  compact = false,
  style,
  testID,
}: IncidentCardProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const typeInfo     = EMERGENCY_TYPES[incident.type];
  const severityInfo = EMERGENCY_SEVERITY[incident.severity];
  const statusInfo   = EMERGENCY_STATUS[incident.status];
  const isCritical   = incident.severity === 'critical';

  // Format time
  const timeAgo = React.useMemo(() => {
    const diff = Date.now() - new Date(incident.createdAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }, [incident.createdAt]);

  const content = (
    <View style={[
      styles.container,
      isCritical && styles.criticalBorder,
      style,
    ]}>
      {/* Severity accent bar */}
      <View style={[styles.severityBar, { backgroundColor: severityInfo.color }]} />

      <View style={styles.body}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.typePill, { backgroundColor: typeInfo.color + '20' }]}>
            <Text style={[styles.typeLabel, { color: typeInfo.color }]}>
              {typeInfo.label}
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusInfo.color + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
            <Text style={[styles.statusLabel, { color: statusInfo.color }]}>
              {statusInfo.label}
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={compact ? 1 : 2}>
          {incident.title}
        </Text>

        {/* Description */}
        {!compact && incident.description && (
          <Text style={styles.description} numberOfLines={2}>
            {incident.description}
          </Text>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          {incident.address && (
            <Text style={styles.location} numberOfLines={1}>
              📍 {incident.address}
            </Text>
          )}
          <Text style={styles.time}>{timeAgo}</Text>
        </View>

        {/* Severity badge */}
        <View style={[styles.severityBadge, { backgroundColor: severityInfo.bgColor }]}>
          <Text style={[styles.severityText, { color: severityInfo.color }]}>
            {severityInfo.label}
          </Text>
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Animated.View style={animStyle}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={() => { scale.value = withSpring(0.98, { damping: 20, stiffness: 300 }); }}
          onPressOut={() => { scale.value = withSpring(1, { damping: 20, stiffness: 300 }); }}
          activeOpacity={1}
          accessibilityRole="button"
          accessibilityLabel={`${incident.severity} incident: ${incident.title}. ${statusInfo.label}. ${timeAgo}`}
          testID={testID}
        >
          {content}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return <View testID={testID}>{content}</View>;
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.xl,
    borderWidth:     1,
    borderColor:     Colors.surface.border,
    overflow:        'hidden',
    ...Shadows.sm,
  },
  criticalBorder: {
    borderColor: Colors.emergency[700],
    ...Shadows.emergency,
  },
  severityBar: { height: 3, width: '100%' },
  body: { padding: SemanticSpacing.insetLG, gap: 10 },

  header: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  typePill: {
    borderRadius:    Radius.full,
    paddingHorizontal: 10,
    paddingVertical:  3,
  },
  typeLabel: { ...TextStyle_Presets.labelXS },

  statusPill: {
    borderRadius:    Radius.full,
    paddingHorizontal: 10,
    paddingVertical:  3,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             5,
    marginLeft:      'auto',
  },
  statusDot:   { width: 6, height: 6, borderRadius: 3 },
  statusLabel: { ...TextStyle_Presets.labelXS },

  title:       { ...TextStyle_Presets.h5, color: Colors.text.primary },
  description: { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  location: { ...TextStyle_Presets.caption, color: Colors.text.tertiary, flex: 1, marginRight: 8 },
  time:     { ...TextStyle_Presets.caption, color: Colors.text.disabled, flexShrink: 0 },

  severityBadge: {
    alignSelf:         'flex-start',
    borderRadius:      Radius.xs,
    paddingHorizontal: 6,
    paddingVertical:   2,
  },
  severityText: { ...TextStyle_Presets.overline },
});
