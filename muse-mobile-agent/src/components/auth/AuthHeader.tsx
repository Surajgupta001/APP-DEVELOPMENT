/**
 * AuthHeader Component ('src/components/auth/AuthHeader.tsx')
 *
 * Consistent top navigation & editorial title header for authentication screens.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AiSparklesIcon, ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Colors } from '@/constants/colors';
import { useAuthTheme } from './authTheme';

export interface AuthHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBrandBadge?: boolean;
  stepLabel?: string;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  title,
  subtitle,
  onBack,
  showBrandBadge = true,
  stepLabel,
}) => {
  const theme = useAuthTheme();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: theme.card,
                borderColor: theme.cardBorder,
              },
              pressed && { opacity: 0.75, transform: [{ scale: 0.96 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={20}
              color={theme.textPrimary}
              strokeWidth={2.2}
            />
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        {showBrandBadge ? (
          <View
            style={[
              styles.brandPill,
              {
                backgroundColor: theme.primarySubtle,
                borderColor: theme.primaryBorder,
              },
            ]}>
            <View style={[styles.brandIconDot, { backgroundColor: theme.primary }]}>
              <HugeiconsIcon
                icon={AiSparklesIcon}
                size={13}
                color={Colors.white}
                strokeWidth={2}
              />
            </View>
            <Text style={[styles.brandLabel, { color: theme.textPrimary }]}>
              Muse <Text style={{ color: theme.primary }}>AI</Text>
            </Text>
          </View>
        ) : null}

        {stepLabel ? (
          <View style={[styles.stepBadge, { backgroundColor: theme.segmentedBg }]}>
            <Text style={[styles.stepText, { color: theme.textSecondary }]}>{stepLabel}</Text>
          </View>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
      </View>

      <View style={styles.textBlock}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 42,
    height: 42,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  brandIconDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  stepBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textBlock: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
    letterSpacing: -0.1,
  },
});
