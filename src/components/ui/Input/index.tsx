import React, { useState, useCallback, forwardRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, TextInputProps, ViewStyle, StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';

export type InputVariant = 'default' | 'search' | 'password' | 'otp' | 'textarea';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?:       string;
  hint?:        string;
  error?:       string;
  variant?:     InputVariant;
  iconLeft?:    React.ReactNode;
  iconRight?:   React.ReactNode;
  onClear?:     () => void;
  containerStyle?: StyleProp<ViewStyle>;
  testID?:      string;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    hint,
    error,
    variant    = 'default',
    iconLeft,
    iconRight,
    onClear,
    containerStyle,
    testID,
    value,
    ...rest
  },
  ref,
) {
  const [isFocused, setFocused]  = useState(false);
  const [showPass,  setShowPass] = useState(false);

  const borderColor = useSharedValue(Colors.surface.border);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
  }));

  const handleFocus = useCallback(() => {
    setFocused(true);
    borderColor.value = withTiming(
      error ? Colors.emergency[500] : Colors.primary[500],
      { duration: 150 },
    );
  }, [error, borderColor]);

  const handleBlur = useCallback(() => {
    setFocused(false);
    borderColor.value = withTiming(
      error ? Colors.emergency[500] : Colors.surface.border,
      { duration: 150 },
    );
  }, [error, borderColor]);

  const isPassword = variant === 'password';

  const inputStyles = [
    styles.input,
    iconLeft  && styles.inputWithIconLeft,
    (iconRight || isPassword || (onClear && value)) && styles.inputWithIconRight,
    variant === 'textarea' && styles.textarea,
  ];

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {label && (
        <Text style={[
          styles.label,
          isFocused && styles.labelFocused,
          error     && styles.labelError,
        ]}>
          {label}
        </Text>
      )}

      <Animated.View style={[styles.inputWrapper, borderStyle, error && styles.inputWrapperError]}>
        {iconLeft  && <View style={styles.iconLeft}>{iconLeft}</View>}

        <TextInput
          ref={ref}
          value={value}
          style={inputStyles}
          placeholderTextColor={Colors.text.disabled}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isPassword && !showPass}
          multiline={variant === 'textarea'}
          numberOfLines={variant === 'textarea' ? 4 : 1}
          accessibilityLabel={label}
          {...rest}
        />

        {onClear && value && !isPassword && (
          <TouchableOpacity
            style={styles.iconRight}
            onPress={onClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Clear input"
            accessibilityRole="button"
          >
            <Text style={styles.clearIcon}>x</Text>
          </TouchableOpacity>
        )}

        {isPassword && (
          <TouchableOpacity
            style={styles.iconRight}
            onPress={() => setShowPass(p => !p)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={showPass ? 'Hide password' : 'Show password'}
            accessibilityRole="button"
          >
            <Text style={styles.passToggle}>{showPass ? 'O' : 'o'}</Text>
          </TouchableOpacity>
        )}

        {iconRight && !isPassword && (
          <View style={styles.iconRight}>{iconRight}</View>
        )}
      </Animated.View>

      {(hint || error) && (
        <Text style={[styles.hint, error && styles.hintError]}>
          {error ?? hint}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: 6 },

  label: {
    ...TextStyle_Presets.labelMedium,
    color: Colors.text.secondary,
  },
  labelFocused: { color: Colors.primary[400] },
  labelError:   { color: Colors.emergency[400] },

  inputWrapper: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.surface.raised,
    borderRadius:    Radius.lg,
    borderWidth:     1.5,
    borderColor:     Colors.surface.border,
    minHeight:       SemanticSpacing.buttonMD,
    overflow:        'hidden',
  },
  inputWrapperError: {
    borderColor: Colors.emergency[500],
  },

  input: {
    flex:              1,
    ...TextStyle_Presets.bodyMedium,
    color:             Colors.text.primary,
    paddingHorizontal: SemanticSpacing.insetMD,
    paddingVertical:   12,
  },
  inputWithIconLeft:  { paddingLeft:  8 },
  inputWithIconRight: { paddingRight: 8 },
  textarea: {
    height:            120,
    textAlignVertical: 'top',
    paddingTop:        12,
  },

  iconLeft:  { paddingLeft:  12, justifyContent: 'center' },
  iconRight: { paddingRight: 12, justifyContent: 'center' },

  clearIcon:  { color: Colors.text.tertiary, fontSize: 12, fontWeight: '700' },
  passToggle: { color: Colors.text.tertiary, fontSize: 14 },

  hint: {
    ...TextStyle_Presets.caption,
    color:      Colors.text.tertiary,
    marginLeft: 4,
  },
  hintError: { color: Colors.emergency[400] },
});