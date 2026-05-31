import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';

export interface DividerProps {
  label?:  string;
  style?:  StyleProp<ViewStyle>;
  color?:  string;
  thick?:  boolean;
}

export const Divider = React.memo(function Divider({
  label,
  style,
  color = Colors.surface.divider,
  thick = false,
}: DividerProps) {
  if (label) {
    return (
      <View style={[styles.row, style]}>
        <View style={[styles.line, { backgroundColor: color }, thick && styles.thick]} />
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.line, { backgroundColor: color }, thick && styles.thick]} />
      </View>
    );
  }
  return (
    <View
      style={[styles.line, { backgroundColor: color }, thick && styles.thick, style]}
      accessibilityRole="separator"
    />
  );
});

const styles = StyleSheet.create({
  line:  { height: 1, flex: 1, backgroundColor: Colors.surface.divider },
  thick: { height: 2 },
  row:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  label: { ...TextStyle_Presets.caption, color: Colors.text.tertiary, flexShrink: 0 },
});