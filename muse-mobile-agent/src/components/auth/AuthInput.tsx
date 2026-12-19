/**
 * AuthInput Component ('src/components/auth/AuthInput.tsx')
 *
 * Polished rounded form input with left Hugeicons icon, animated focus state,
 * optional right accessory slot, and inline validation feedback.
 */

import React, { useState, type ComponentProps, type ComponentRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AlertCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useAuthTheme } from './authTheme';

export type AuthIconProp = ComponentProps<typeof HugeiconsIcon>['icon'];

export interface AuthInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | null;
  touched?: boolean;
  icon?: AuthIconProp;
  rightAccessory?: React.ReactNode;
  helperText?: string;
  containerStyle?: ViewStyle;
  inputRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  label,
  value,
  onChangeText,
  error,
  touched = false,
  icon,
  rightAccessory,
  helperText,
  containerStyle,
  inputRef,
  onFocus,
  onBlur,
  ...rest
}) => {
  const theme = useAuthTheme();
  const [isFocused, setIsFocused] = useState(false);
  const focusProgress = useSharedValue(0);

  const showError = Boolean(touched && error);

  const animatedBorderStyle = useAnimatedStyle(() => ({
    borderWidth: focusProgress.value > 0.5 || showError ? 1.5 : 1.25,
  }));

  const borderColor = showError
    ? theme.error
    : isFocused
      ? theme.inputFocusedBorder
      : theme.inputBorder;

  const backgroundColor = isFocused ? theme.inputFocusedBg : theme.inputBg;
  const iconColor = showError
    ? theme.error
    : isFocused
      ? theme.primary
      : theme.textMuted;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={[styles.label, { color: theme.textPrimary }]}>{label}</Text>

      <Animated.View
        style={[
          styles.inputShell,
          {
            backgroundColor,
            borderColor,
          },
          isFocused && !showError && styles.focusedShadow,
          animatedBorderStyle,
        ]}>
        {icon ? (
          <View style={styles.leftIcon}>
            <HugeiconsIcon
              icon={icon}
              size={20}
              color={iconColor}
              strokeWidth={1.9}
            />
          </View>
        ) : null}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={theme.textMuted}
          onFocus={(e) => {
            setIsFocused(true);
            focusProgress.value = withTiming(1, { duration: 150 });
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            focusProgress.value = withTiming(0, { duration: 150 });
            onBlur?.(e);
          }}
          style={[styles.input, { color: theme.textPrimary }]}
          {...rest}
        />

        {rightAccessory ? <View style={styles.rightAccessory}>{rightAccessory}</View> : null}
      </Animated.View>

      {showError ? (
        <Animated.View entering={FadeIn.duration(160)} style={styles.errorRow}>
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={14}
            color={theme.error}
            strokeWidth={2}
          />
          <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
        </Animated.View>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: theme.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
    marginBottom: 7,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 15,
    paddingHorizontal: 14,
  },
  focusedShadow: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  leftIcon: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '500',
    letterSpacing: -0.1,
    paddingVertical: 0,
    height: '100%',
  },
  rightAccessory: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 2,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
    lineHeight: 17,
  },
  helperText: {
    fontSize: 12,
    marginTop: 6,
    paddingHorizontal: 2,
  },
});
