import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue,
  withTiming, withSpring, runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows, ZIndex } from '@/theme/spacing';
import type { ToastNotification } from '@/store/notification.store';

interface ToastItemProps {
  toast:      ToastNotification;
  onDismiss:  (id: string) => void;
}

const TOAST_CONFIG: Record<ToastNotification['type'], { bg: string; border: string; icon: string }> = {
  success: { bg: Colors.state.successBg,   border: Colors.success[500],   icon: '✓' },
  error:   { bg: Colors.state.emergencyBg,  border: Colors.emergency[500], icon: '✕' },
  warning: { bg: Colors.state.warningBg,   border: Colors.warning[500],   icon: '!' },
  info:    { bg: Colors.state.infoBg,      border: Colors.info[500],      icon: 'i' },
};

const ICON_COLORS: Record<ToastNotification['type'], string> = {
  success: Colors.success[400],
  error:   Colors.emergency[400],
  warning: Colors.warning[400],
  info:    Colors.info[400],
};

export const ToastItem = React.memo(function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const translateY = useSharedValue(-80);
  const opacity    = useSharedValue(0);
  const config     = TOAST_CONFIG[toast.type];
  const duration   = toast.duration ?? 3500;
  const timerRef   = useRef<ReturnType<typeof setTimeout>>();

  const dismiss = React.useCallback(() => {
    translateY.value = withTiming(-80, { duration: 200 });
    opacity.value    = withTiming(0,   { duration: 200 }, () => {
      runOnJS(onDismiss)(toast.id);
    });
  }, [translateY, opacity, onDismiss, toast.id]);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 20, stiffness: 260 });
    opacity.value    = withTiming(1, { duration: 200 });
    timerRef.current = setTimeout(dismiss, duration);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity:   opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.toast,
        { backgroundColor: config.bg, borderLeftColor: config.border },
        animStyle,
      ]}
      accessibilityRole="alert"
      accessibilityLabel={`${toast.type}: ${toast.title}${toast.message ? `. ${toast.message}` : ''}`}
    >
      <View style={[styles.iconBg, { backgroundColor: config.border + '30' }]}>
        <Text style={[styles.icon, { color: ICON_COLORS[toast.type] }]}>{config.icon}</Text>
      </View>
      <View style={styles.textGroup}>
        <Text style={styles.title} numberOfLines={1}>{toast.title}</Text>
        {toast.message && (
          <Text style={styles.message} numberOfLines={2}>{toast.message}</Text>
        )}
      </View>
      <TouchableOpacity
        onPress={dismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityLabel="Dismiss"
        accessibilityRole="button"
      >
        <Text style={styles.dismiss}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

/** ToastContainer — render at root of each screen */
export const ToastContainer = React.memo(function ToastContainer({
  toasts,
  onDismiss,
}: { toasts: ToastNotification[]; onDismiss: (id: string) => void }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.container, { top: insets.top + 8 }]}
      pointerEvents="box-none"
    >
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </View>
  );
});

const { width: SCREEN_W } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    position:          'absolute',
    left:              SemanticSpacing.screenPadH,
    right:             SemanticSpacing.screenPadH,
    zIndex:            ZIndex.toast,
    gap:               8,
    pointerEvents:     'box-none',
  },
  toast: {
    flexDirection:     'row',
    alignItems:        'center',
    borderRadius:      Radius.lg,
    borderLeftWidth:   3,
    padding:           SemanticSpacing.insetSM,
    gap:               10,
    ...Shadows.lg,
  },
  iconBg: {
    width:         32,
    height:        32,
    borderRadius:  Radius.full,
    alignItems:    'center',
    justifyContent:'center',
    flexShrink:    0,
  },
  icon:      { fontSize: 14, fontWeight: '700' },
  textGroup: { flex: 1, gap: 2 },
  title:     { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  message:   { ...TextStyle_Presets.bodyXS, color: Colors.text.secondary },
  dismiss:   { color: Colors.text.disabled, fontSize: 12, fontWeight: '700', padding: 4 },
});
