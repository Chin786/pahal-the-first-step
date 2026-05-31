import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius } from '@/theme/spacing';

export type BadgeVariant  = 'primary' | 'emergency' | 'success' | 'warning' | 'ai' | 'info' | 'neutral';
export type BadgeSize     = 'xs' | 'sm' | 'md';
export type BadgeShape    = 'pill' | 'square';

export interface BadgeProps {
  label?:    string;
  count?:    number;
  variant?:  BadgeVariant;
  size?:     BadgeSize;
  shape?:    BadgeShape;
  dot?:      boolean;
  style?:    StyleProp<ViewStyle>;
  maxCount?: number;
  testID?:   string;
}

export const Badge = React.memo(function Badge({
  label,
  count,
  variant  = 'primary',
  size     = 'sm',
  shape    = 'pill',
  dot      = false,
  style,
  maxCount = 99,
  testID,
}: BadgeProps) {
  const displayText = count !== undefined
    ? count > maxCount ? `${maxCount}+` : String(count)
    : label;

  if (dot) {
    return (
      <View
        style={[styles.dot, styles[`dot_${variant}`], style]}
        testID={testID}
        accessibilityLabel={label}
        accessibilityRole="text"
      />
    );
  }

  return (
    <View
      style={[
        styles.base,
        styles[`variant_${variant}`],
        styles[`size_${size}`],
        shape === 'square' && styles.square,
        style,
      ]}
      testID={testID}
      accessibilityRole="text"
      accessibilityLabel={displayText}
    >
      {displayText ? (
        <Text
          style={[styles.label, styles[`labelSize_${size}`], styles[`labelVariant_${variant}`]]}
          numberOfLines={1}
        >
          {displayText}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius:   Radius.full,
    alignItems:     'center',
    justifyContent: 'center',
    alignSelf:      'flex-start',
  },
  square:    { borderRadius: Radius.xs },

  // Dot indicator
  dot:       { width: 8, height: 8, borderRadius: Radius.full },
  dot_primary:   { backgroundColor: Colors.primary[500] },
  dot_emergency: { backgroundColor: Colors.emergency[500] },
  dot_success:   { backgroundColor: Colors.success[500] },
  dot_warning:   { backgroundColor: Colors.warning[500] },
  dot_ai:        { backgroundColor: Colors.ai[500] },
  dot_info:      { backgroundColor: Colors.info[500] },
  dot_neutral:   { backgroundColor: Colors.neutral[500] },

  // Sizes
  size_xs: { paddingHorizontal: 6,  paddingVertical: 2, minWidth: 16 },
  size_sm: { paddingHorizontal: 8,  paddingVertical: 3, minWidth: 20 },
  size_md: { paddingHorizontal: 10, paddingVertical: 4, minWidth: 24 },

  // Backgrounds
  variant_primary:   { backgroundColor: Colors.state.primaryBg,   borderWidth: 1, borderColor: Colors.primary[600]   },
  variant_emergency: { backgroundColor: Colors.state.emergencyBg,  borderWidth: 1, borderColor: Colors.emergency[500]  },
  variant_success:   { backgroundColor: Colors.state.successBg,    borderWidth: 1, borderColor: Colors.success[500]    },
  variant_warning:   { backgroundColor: Colors.state.warningBg,    borderWidth: 1, borderColor: Colors.warning[500]    },
  variant_ai:        { backgroundColor: Colors.state.aiBg,         borderWidth: 1, borderColor: Colors.ai[500]         },
  variant_info:      { backgroundColor: Colors.state.infoBg,       borderWidth: 1, borderColor: Colors.info[500]       },
  variant_neutral:   { backgroundColor: Colors.surface.raised,     borderWidth: 1, borderColor: Colors.surface.border  },

  // Label
  label: { ...TextStyle_Presets.labelXS },
  labelSize_xs: { fontSize: 9  },
  labelSize_sm: { fontSize: 10 },
  labelSize_md: { fontSize: 11 },

  labelVariant_primary:   { color: Colors.primary[300]   },
  labelVariant_emergency: { color: Colors.emergency[300]  },
  labelVariant_success:   { color: Colors.success[300]    },
  labelVariant_warning:   { color: Colors.warning[300]    },
  labelVariant_ai:        { color: Colors.ai[300]         },
  labelVariant_info:      { color: Colors.info[300]       },
  labelVariant_neutral:   { color: Colors.text.secondary  },
});