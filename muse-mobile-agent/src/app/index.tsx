/**
 * Welcome / Get Started Screen ('/')
 *
 * Premium onboarding landing screen for Muse AI:
 * - Animated brand emblem & gradient aura
 * - Headline: "Your AI. Your World. Your Muse."
 * - Concise assistant introduction & capability highlights
 * - Primary CTA: "Get Started" -> navigates to /auth
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AiSparklesIcon,
  ArrowRight01Icon,
  CheckmarkSquare02Icon,
  ShieldKeyIcon,
  SparklesIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import {
  AuthBackground,
  LoadingIndicator,
  PrimaryButton,
  useAuthTheme,
} from '@/components/auth';

const CAPABILITIES = [
  { label: 'Autonomous Tasks', icon: CheckmarkSquare02Icon },
  { label: 'Smart Workflows', icon: SparklesIcon },
  { label: 'Private & Secure', icon: ShieldKeyIcon },
] as const;

export default function WelcomeScreen() {
  const router = useRouter();
  const theme = useAuthTheme();
  const { isLoading } = useAuth();

  const pulse = useSharedValue(0);
  const floatY = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    floatY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [pulse, floatY]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.14 }],
    opacity: 0.45 + pulse.value * 0.3,
  }));

  const emblemFloatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.loadingRoot, { backgroundColor: theme.background }]}>
        <AuthBackground variant="hero" />
        <LoadingIndicator size="large" label="Preparing Muse AI..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top', 'bottom', 'left', 'right']}>
      <AuthBackground variant="hero" />

      <View style={styles.content}>
        {/* Top Wordmark Badge */}
        <Animated.View
          entering={FadeInDown.duration(450)}
          style={[
            styles.topBadge,
            {
              backgroundColor: theme.primarySubtle,
              borderColor: theme.primaryBorder,
            },
          ]}>
          <View style={[styles.topBadgeDot, { backgroundColor: theme.primary }]} />
          <Text style={[styles.topBadgeText, { color: theme.primary }]}>
            Muse AI Mobile Agent
          </Text>
        </Animated.View>

        {/* Center Hero */}
        <View style={styles.heroSection}>
          <Animated.View entering={FadeInDown.delay(100).duration(550)} style={styles.emblemStage}>
            <Animated.View
              style={[
                styles.outerGlowRing,
                { backgroundColor: theme.primarySubtle, borderColor: theme.primaryBorder },
                glowStyle,
              ]}
            />
            <Animated.View
              style={[
                styles.emblemCircle,
                { backgroundColor: theme.primary },
                emblemFloatStyle,
              ]}>
              <HugeiconsIcon
                icon={AiSparklesIcon}
                size={44}
                color={Colors.white}
                strokeWidth={1.75}
              />
            </Animated.View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(180).duration(550)} style={styles.brandRow}>
            <Text style={[styles.brandName, { color: theme.textPrimary }]}>Muse</Text>
            <Text style={[styles.brandAccent, { color: theme.primary }]}> AI</Text>
          </Animated.View>

          <Animated.Text
            entering={FadeInUp.delay(260).duration(550)}
            style={[styles.headline, { color: theme.textPrimary }]}>
            Your AI. Your World. Your Muse.
          </Animated.Text>

          <Animated.Text
            entering={FadeInUp.delay(340).duration(550)}
            style={[styles.description, { color: theme.textSecondary }]}>
            A personal AI agent built to think with you, automate your daily workflows, and
            keep your connected tools effortlessly in sync.
          </Animated.Text>

          <Animated.View
            entering={FadeInUp.delay(420).duration(550)}
            style={styles.capabilitiesRow}>
            {CAPABILITIES.map((item) => (
              <View
                key={item.label}
                style={[
                  styles.capabilityChip,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                  },
                ]}>
                <HugeiconsIcon
                  icon={item.icon}
                  size={14}
                  color={theme.primary}
                  strokeWidth={2}
                />
                <Text style={[styles.capabilityLabel, { color: theme.textSecondary }]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </Animated.View>
        </View>

        {/* Bottom Primary CTA */}
        <Animated.View entering={FadeInUp.delay(480).duration(550)} style={styles.footer}>
          <PrimaryButton
            title="Get Started"
            onPress={() => router.push('/auth')}
            rightIcon={
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={20}
                color={Colors.white}
                strokeWidth={2.2}
              />
            }
            accessibilityLabel="Get Started with Muse AI"
          />

          <Text style={[styles.footerNote, { color: theme.textMuted }]}>
            Protected by secure email and password authentication
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  topBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  topBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 16,
  },
  emblemStage: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  outerGlowRing: {
    position: 'absolute',
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
  },
  emblemCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  brandAccent: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headline: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    textAlign: 'center',
    lineHeight: 38,
    marginBottom: 14,
  },
  description: {
    fontSize: 15.5,
    lineHeight: 23,
    textAlign: 'center',
    letterSpacing: -0.1,
    maxWidth: 340,
    marginBottom: 24,
  },
  capabilitiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  capabilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  capabilityLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  footer: {
    width: '100%',
    gap: 14,
    alignItems: 'center',
  },
  footerNote: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
