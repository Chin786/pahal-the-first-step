/**
 * PAHAL Citizen Tab Layout
 * 5 tabs: Home · SOS · Incidents · Alerts · Profile
 */
import React, { useEffect, useRef } from 'react';
import { Tabs, router } from 'expo-router';
import {
  View, Text, StyleSheet, Animated, TouchableOpacity, Platform,
} from 'react-native';
import { Colors }            from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius }            from '@/theme/spacing';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';

// ─── SOS Pulse Button (center tab) ───────────────────────────────────────────
function SOSTabIcon({ focused }: { focused: boolean }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const glow  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulse, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(glow,  { toValue: 1,    duration: 700, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(pulse, { toValue: 1.0, duration: 700, useNativeDriver: true }),
          Animated.timing(glow,  { toValue: 0,   duration: 700, useNativeDriver: true }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View style={[
      styles.sosBtn,
      { transform: [{ scale: pulse }] },
      focused && styles.sosBtnFocused,
    ]}>
      <Animated.View style={[styles.sosGlow, { opacity: glow }]} />
      <Text style={styles.sosEmoji}>🚨</Text>
    </Animated.View>
  );
}

// ─── Standard Tab Icon ────────────────────────────────────────────────────────
function TabIcon({
  emoji, label, focused, badge,
}: { emoji: string; label: string; focused: boolean; badge?: number }) {
  return (
    <View style={styles.tabItem}>
      <View>
        <Text style={styles.emoji}>{emoji}</Text>
        {badge !== undefined && badge > 0 && (
          <View style={styles.badgeWrap}>
            <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
    </View>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function CitizenLayout() {
  const { isReady } = useProtectedRoute({ role: 'citizen' });

  if (!isReady) return null;

  return (
    <Tabs
      screenOptions={{
        headerShown:     false,
        tabBarStyle:     styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarTestID: 'tab-home',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="Home" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="incidents"
        options={{
          title: 'Incidents',
          tabBarTestID: 'tab-incidents',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📋" label="Incidents" focused={focused} />
          ),
        }}
      />

      {/* Centre SOS tab */}
      <Tabs.Screen
        name="sos"
        options={{
          title: 'SOS',
          tabBarTestID: 'tab-sos',
          tabBarIcon: ({ focused }) => <SOSTabIcon focused={focused} />,
          tabBarStyle: { display: 'none' },   // hide default tab bar for this "floating" btn
        }}
      />

      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarTestID: 'tab-alerts',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🔔" label="Alerts" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarTestID: 'tab-profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" label="Profile" focused={focused} />
          ),
        }}
      />

      {/* Hidden tabs — not in tab bar */}
      <Tabs.Screen name="evidence" options={{ href: null }} />
      <Tabs.Screen name="status"   options={{ href: null }} />
      <Tabs.Screen name="map"      options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor:  Colors.surface.base,
    borderTopColor:   Colors.surface.divider,
    borderTopWidth:   1,
    height:           Platform.OS === 'ios' ? 88 : 70,
    paddingBottom:    Platform.OS === 'ios' ? 24 : 10,
  },
  tabItem:  { alignItems: 'center', gap: 3 },
  emoji:    { fontSize: 22 },
  label:    { ...TextStyle_Presets.tabLabel, color: Colors.text.disabled },
  labelActive: { color: Colors.primary[400] },

  // Badge
  badgeWrap: {
    position: 'absolute',
    top: -4, right: -8,
    backgroundColor: Colors.emergency[500],
    borderRadius: 8,
    minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { ...TextStyle_Presets.overline, color: '#FFF', fontSize: 9 },

  // SOS centre button
  sosBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.emergency[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    shadowColor: Colors.emergency[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 12,
  },
  sosBtnFocused: { backgroundColor: Colors.emergency[700] },
  sosGlow: {
    position: 'absolute',
    width: 70, height: 70,
    borderRadius: 35,
    backgroundColor: Colors.emergency[500],
    opacity: 0.3,
  },
  sosEmoji: { fontSize: 26 },
});
