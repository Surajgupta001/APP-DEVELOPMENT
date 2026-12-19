/**
 * PrimaryButton Component ('src/components/auth/PrimaryButton.tsx')
 *
 * High-craft CTA button with gradient background, tactile spring press feedback,
 * disabled handling, and integrated LoadingIndicator.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { useAuthTheme } from './authTheme';
import { LoadingIndicator } from './LoadingIndicator';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  loading = false,
  loadingText,
  disabled = false,
  variant = 'primary',
  leftIcon,
  rightIcon,
  style,
  accessibilityLabel,
}) => {
  const theme = useAuthTheme();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isDisabled) {
      scale.set(withSpring(0.98, { damping: 18, stiffness: 320 }));
    }
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 18, stiffness: 320 }));
  };

  const textColor =
    variant === 'primary'
      ? Colors.white
      : variant === 'secondary'
        ? theme.textPrimary
        : theme.primary;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.buttonBase,
        variant === 'primary' && styles.primaryShadow,
        variant === 'secondary' && {
          backgroundColor: theme.card,
          borderWidth: 1.5,
          borderColor: theme.cardBorder,
        },
        variant === 'ghost' && styles.ghostButton,
        isDisabled && styles.disabled,
        animatedStyle,
        style,
      ]}>
      {variant === 'primary' && (
        <View pointerEvents="none" style={styles.gradientWrap}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="musePrimaryBtnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={theme.primaryLight} stopOpacity="1" />
                <Stop offset="100%" stopColor={theme.primaryDark} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#musePrimaryBtnGrad)" />
          </Svg>
        </View>
      )}

      {loading ? (
        <LoadingIndicator
          size="small"
          color={textColor}
          label={loadingText}
        />
      ) : (
        <View style={styles.contentRow}>
          {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
          <Text style={[styles.title, { color: textColor }]}>{title}</Text>
          {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
        </View>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 22,
    width: '100%',
  },
  primaryShadow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  ghostButton: {
    height: 44,
    backgroundColor: 'transparent',
  },
  gradientWrap: {
    ...StyleSheet.absoluteFill,
  },
  disabled: {
    opacity: 0.55,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
