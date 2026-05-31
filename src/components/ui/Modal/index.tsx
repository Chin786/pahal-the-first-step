import React, { useEffect } from 'react';
import {
  Modal as RNModal, View, Text, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  Pressable, ScrollView,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue,
  withTiming, withSpring,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, ZIndex, Shadows } from '@/theme/spacing';

export type ModalVariant = 'center' | 'bottom';

export interface ModalProps {
  visible:     boolean;
  onClose:     () => void;
  title?:      string;
  subtitle?:   string;
  children:    React.ReactNode;
  variant?:    ModalVariant;
  showHandle?: boolean;
  footer?:     React.ReactNode;
  scrollable?: boolean;
  testID?:     string;
}

export const Modal = React.memo(function Modal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  variant    = 'bottom',
  showHandle = true,
  footer,
  scrollable = true,
  testID,
}: ModalProps) {
  const opacity    = useSharedValue(0);
  const translateY = useSharedValue(variant === 'bottom' ? 400 : 0);
  const scale      = useSharedValue(variant === 'center' ? 0.92 : 1);

  useEffect(() => {
    if (visible) {
      opacity.value    = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, { damping: 28, stiffness: 300 });
      scale.value      = withSpring(1, { damping: 28, stiffness: 300 });
    } else {
      opacity.value    = withTiming(0, { duration: 150 });
      translateY.value = withTiming(variant === 'bottom' ? 400 : 0, { duration: 200 });
      scale.value      = withTiming(variant === 'center' ? 0.92 : 1, { duration: 150 });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const Content = scrollable ? ScrollView : View;

  return (
    <RNModal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
      testID={testID}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Scrim */}
        <Animated.View style={[styles.scrim, scrimStyle]}>
          <Pressable style={styles.scrimPressable} onPress={onClose} accessibilityLabel="Close modal" />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            variant === 'center' && styles.sheetCenter,
            variant === 'bottom' && styles.sheetBottom,
            sheetStyle,
          ]}
          accessibilityViewIsModal
          accessibilityRole="dialog"
          accessibilityLabel={title ?? 'Modal dialog'}
        >
          {/* Drag handle */}
          {showHandle && variant === 'bottom' && (
            <View style={styles.handle} accessibilityElementsHidden />
          )}

          {/* Header */}
          {(title || subtitle) && (
            <View style={styles.header}>
              <View style={styles.headerText}>
                {title    && <Text style={styles.title}>{title}</Text>}
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
              </View>
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityLabel="Close"
                accessibilityRole="button"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.closeIcon}>X</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Body */}
          <Content
            style={styles.body}
            {...(scrollable ? { showsVerticalScrollIndicator: false } : {})}
          >
            {children}
          </Content>

          {/* Footer */}
          {footer && <View style={styles.footer}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </RNModal>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },

  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.surface.scrim,
    zIndex:          ZIndex.overlay,
  },
  scrimPressable: { flex: 1 },

  sheet: {
    backgroundColor: Colors.surface.base,
    zIndex:          ZIndex.modal,
    ...Shadows['2xl'],
  },
  sheetBottom: {
    borderTopLeftRadius:  Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    maxHeight:            '90%',
  },
  sheetCenter: {
    marginHorizontal: 20,
    borderRadius:     Radius['2xl'],
    alignSelf:        'center',
    width:            '100%',
    maxWidth:         440,
    position:         'absolute',
    top:              '50%',
    transform:        [{ translateY: -200 }],
  },

  handle: {
    width:           40,
    height:          4,
    borderRadius:    Radius.full,
    backgroundColor: Colors.surface.overlay,
    alignSelf:       'center',
    marginTop:       12,
    marginBottom:    8,
  },

  header: {
    flexDirection:     'row',
    alignItems:        'flex-start',
    justifyContent:    'space-between',
    paddingHorizontal: SemanticSpacing.insetXL,
    paddingTop:        SemanticSpacing.insetMD,
    paddingBottom:     SemanticSpacing.insetSM,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface.divider,
    gap: 12,
  },
  headerText: { flex: 1, gap: 3 },
  title:      { ...TextStyle_Presets.h5, color: Colors.text.primary },
  subtitle:   { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },

  closeBtn:  { padding: 4, marginTop: 2 },
  closeIcon: { color: Colors.text.tertiary, fontSize: 16, fontWeight: '700' },

  body: { padding: SemanticSpacing.insetXL },
  footer: {
    padding:        SemanticSpacing.insetMD,
    borderTopWidth: 1,
    borderTopColor: Colors.surface.divider,
    gap:            SemanticSpacing.gapMD,
  },
});
