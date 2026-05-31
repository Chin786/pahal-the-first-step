import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={styles.tab}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
    </View>
  );
}

export default function AdminLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: styles.tabBar, tabBarShowLabel: false }}>
      <Tabs.Screen name="index"        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji={'\uD83D\uDEA8'} label="Feed"    focused={focused} /> }} />
      <Tabs.Screen name="notifications" options={{ tabBarIcon: ({ focused }) => <TabIcon emoji={'\uD83D\uDD14'} label="Alerts"  focused={focused} /> }} />
      <Tabs.Screen name="diagnostics"  options={{ tabBarIcon: ({ focused }) => <TabIcon emoji={'\uD83D\uDD27'} label="Diag"    focused={focused} /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar:     { backgroundColor: Colors.surface.base, borderTopColor: Colors.surface.divider, borderTopWidth: 1, height: 70, paddingBottom: 10 },
  tab:        { alignItems: 'center', gap: 3 },
  emoji:      { fontSize: 22 },
  label:      { ...TextStyle_Presets.tabLabel, color: Colors.text.disabled },
  labelActive:{ color: Colors.primary[400] },
});
