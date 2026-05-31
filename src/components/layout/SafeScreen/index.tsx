import React from 'react';
import {
  View, StyleSheet, ViewStyle, StyleProp,
  Platform, ScrollView, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/theme/colors';
import { SemanticSpacing } from '@/theme/spacing';

export interface SafeScreenProps {
  children:    React.ReactNode;
  style?:      StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  statusBarStyle?: 'light' | 'dark' | 'auto';
  backgroundColor?: string;
  padHorizontal?: boolean;
  keyboardAware?: boolean;
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

export const SafeScreen = React.memo(function SafeScreen({
  children,
  style,
  contentStyle,
  scrollable    = false,
  statusBarStyle = 'light',
  backgroundColor = Colors.surface.bg,
  padHorizontal   = false,
  keyboardAware   = false,
  edges           = ['top', 'bottom', 'left', 'right'],
}: SafeScreenProps) {
  const content = scrollable ? (
    <ScrollView
      style={[styles.scroll, contentStyle]}
      contentContainerStyle={[styles.scrollContent, padHorizontal && styles.padH]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padHorizontal && styles.padH, contentStyle]}>
      {children}
    </View>
  );

  const inner = keyboardAware ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  ) : content;

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor }, style]}
      edges={edges}
    >
      <StatusBar style={statusBarStyle} backgroundColor={backgroundColor} />
      {inner}
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  root:         { flex: 1 },
  flex:         { flex: 1 },
  scroll:       { flex: 1 },
  scrollContent:{ flexGrow: 1 },
  padH:         { paddingHorizontal: SemanticSpacing.screenPadH },
});
