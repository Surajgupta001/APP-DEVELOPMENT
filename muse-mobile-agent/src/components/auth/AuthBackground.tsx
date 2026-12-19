/**
 * AuthBackground Component ('src/components/auth/AuthBackground.tsx')
 *
 * Subtle AI-inspired atmospheric background featuring soft SVG linear gradients
 * and gently floating radial ambient orbs.
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useAuthTheme } from './authTheme';

interface AuthBackgroundProps {
  variant?: 'hero' | 'subtle';
}

export const AuthBackground: React.FC<AuthBackgroundProps> = ({ variant = 'subtle' }) => {
  const theme = useAuthTheme();
  const floatA = useSharedValue(0);
  const floatB = useSharedValue(0);

  useEffect(() => {
    floatA.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 4500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 4500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    floatB.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 5800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [floatA, floatB]);

  const orbAStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatA.value * 14 },
      { scale: 1 + floatA.value * 0.05 },
    ],
  }));

  const orbBStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -floatB.value * 12 },
      { scale: 1 + floatB.value * 0.04 },
    ],
  }));

  const gradientTop = theme.isDark ? '#0B0F17' : '#F8FBFF';
  const gradientBottom = theme.isDark ? '#0F172A' : '#FFFFFF';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="museAuthBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={gradientTop} stopOpacity="1" />
            <Stop offset="55%" stopColor={theme.background} stopOpacity="1" />
            <Stop offset="100%" stopColor={gradientBottom} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#museAuthBgGrad)" />
      </Svg>

      <Animated.View
        style={[
          styles.orbTopRight,
          variant === 'hero' && styles.orbHeroTop,
          { backgroundColor: theme.orbPrimary },
          orbAStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.orbBottomLeft,
          variant === 'hero' && styles.orbHeroBottom,
          { backgroundColor: theme.orbSecondary },
          orbBStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  orbTopRight: {
    position: 'absolute',
    top: -80,
    right: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  orbHeroTop: {
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -70,
    right: -60,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -90,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  orbHeroBottom: {
    width: 280,
    height: 280,
    borderRadius: 140,
    bottom: -80,
    left: -70,
  },
});
