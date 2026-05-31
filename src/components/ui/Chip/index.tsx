import React, { useCallback } from 'react';
import {
  TouchableOpacity, Text, View,
  StyleSheet, ViewStyle, StyleProp,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius } from '@/theme/spacing';

export type ChipVariant = 'default' | 'primary' | 'emergency' | 'success' | 'warning' | 'ai';

export interface ChipProps {
  label:      string;
  selected?:  boolean;
  onPress?:   () => void;
  onRemove?:  () => void;
  variant?:   ChipVariant;
  disabled?:  boolean;
  iconLeft?:  React.ReactNode;
  style?:     StyleProp<ViewStyle>;
  testID?:    string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Chip = React.memo(function Chip({
  label,
  selected  = false,
  onPress,
  onRemove,
  variant   = 'default',
  disabled  = false,
  iconLeft,
  style,
  testID,
}: ChipProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn  = useCallback(() => { scale.value = withSpring(0.95); }, [scale]);
  const handlePressOut = useCallback(() => { scale.value = withSpring(1);    }, [scale]);

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || !onPress}
      activeOpacity={1}
      style={[
        animStyle,
        styles.base,
        selected ? styles[`selected_${variant}`] : styles[`unselected_${variant}`],
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      testID={testID}
    >
      <View style={styles.inner}>
        {iconLeft && <View style={styles.icon}>{iconLeft}</View>}
        <Text
          style={[
            styles.label,
            selected ? styles[`labelSelected_${variant}`] : styles.labelUnselected,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {onRemove && (
          <TouchableOpacity
            onPress={onRemove}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={`Remove ${label}`}
            accessibilityRole="button"
          >
            <Text style={styles.removeIcon}>x</Text>
          </TouchableOpacity>
        )}
      </View>
    </AnimatedTouchable>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius:      Radius.full,
    paddingVertical:   6,
    paddingHorizontal: 14,
    borderWidth:       1.5,
    alignSelf:         'flex-start',
  },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon:  { marginRight: 2 },
  disabled: { opacity: 0.4 },

  // Unselected states
  unselected_default:   { backgroundColor: Colors.surface.raised,   borderColor: Colors.surface.border  },
  unselected_primary:   { backgroundColor: Colors.surface.raised,   borderColor: Colors.primary[700]    },
  unselected_emergency: { backgroundColor: Colors.surface.raised,   borderColor: Colors.emergency[700]  },
  unselected_success:   { backgroundColor: Colors.surface.raised,   borderColor: Colors.success[700]    },
  unselected_warning:   { backgroundColor: Colors.surface.raised,   borderColor: Colors.warning[700]    },
  unselected_ai:        { backgroundColor: Colors.surface.raised,   borderColor: Colors.ai[700]         },

  // Selected states
  selected_default:   { backgroundColor: Colors.surface.overlay,    borderColor: Colors.neutral[500]    },
  selected_primary:   { backgroundColor: Colors.state.primaryBg,    borderColor: Colors.primary[500]    },
  selected_emergency: { backgroundColor: Colors.state.emergencyBg,  borderColor: Colors.emergency[400]  },
  selected_success:   { backgroundColor: Colors.state.successBg,    borderColor: Colors.success[400]    },
  selected_warning:   { backgroundColor: Colors.state.warningBg,    borderColor: Colors.warning[400]    },
  selected_ai:        { backgroundColor: Colors.state.aiBg,         borderColor: Colors.ai[400]         },

  // Labels
  label:              { ...TextStyle_Presets.labelSmall },
  labelUnselected:    { color: Colors.text.secondary },
  labelSelected_default:   { color: Colors.text.primary   },
  labelSelected_primary:   { color: Colors.primary[300]   },
  labelSelected_emergency: { color: Colors.emergency[300] },
  labelSelected_success:   { color: Colors.success[300]   },
  labelSelected_warning:   { color: Colors.warning[300]   },
  labelSelected_ai:        { color: Colors.ai[300]        },

  removeIcon: { color: Colors.text.tertiary, fontSize: 10, fontWeight: '700' },
});