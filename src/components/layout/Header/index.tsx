import React from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, ViewStyle, StyleProp, Platform, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { SemanticSpacing, Shadows } from '@/theme/spacing';

export interface HeaderProps {
  title:        string;
  subtitle?:    string;
  onBack?:      () => void;
  actionLeft?:  React.ReactNode;
  actionRight?: React.ReactNode;
  variant?:     'default' | 'transparent' | 'emergency';
  style?:       StyleProp<ViewStyle>;
  testID?:      string;
}

export const Header = React.memo(function Header({
  title,
  subtitle,
  onBack,
  actionLeft,
  actionRight,
  variant = 'default',
  style,
  testID,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + 8;

  return (
    <View
      style={[
        styles.container,
        styles[`variant_${variant}`],
        { paddingTop },
        style,
      ]}
      testID={testID}
    >
      {/* Left slot */}
      <View style={styles.slot}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[
              styles.backIcon,
              variant === 'emergency' && styles.iconEmergency,
            ]}>←</Text>
          </TouchableOpacity>
        )}
        {actionLeft && !onBack && actionLeft}
      </View>

      {/* Center */}
      <View style={styles.center}>
        <Text
          style={[
            styles.title,
            variant === 'emergency' && styles.titleEmergency,
          ]}
          numberOfLines={1}
          accessibilityRole="header"
        >
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        )}
      </View>

      {/* Right slot */}
      <View style={[styles.slot, styles.slotRight]}>
        {actionRight}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: SemanticSpacing.screenPadH,
    paddingBottom:     12,
    minHeight:         SemanticSpacing.headerHeight,
    gap:               8,
  },
  variant_default: {
    backgroundColor: Colors.surface.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface.divider,
  },
  variant_transparent: { backgroundColor: 'transparent' },
  variant_emergency: {
    backgroundColor: Colors.state.emergencyBg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.emergency[700],
  },

  slot:      { width: 44, alignItems: 'flex-start' },
  slotRight: { alignItems: 'flex-end' },
  center:    { flex: 1, alignItems: 'center', gap: 2 },

  backBtn:       { padding: 4 },
  backIcon:      { color: Colors.text.primary, fontSize: 22, fontWeight: '300' },
  iconEmergency: { color: Colors.emergency[300] },

  title:          { ...TextStyle_Presets.navTitle, color: Colors.text.primary },
  titleEmergency: { color: Colors.emergency[300] },
  subtitle:       { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
});
