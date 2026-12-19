/**
 * Auth Theme Palette Helper ('src/components/auth/authTheme.ts')
 *
 * Provides light/dark adaptive surface, text, border, and gradient tokens
 * anchored to Muse AI's brand palette.
 */

import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/colors';

export interface AuthPalette {
  isDark: boolean;
  background: string;
  backgroundSecondary: string;
  card: string;
  cardBorder: string;
  inputBg: string;
  inputFocusedBg: string;
  inputBorder: string;
  inputFocusedBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primarySubtle: string;
  primaryBorder: string;
  error: string;
  errorBg: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  segmentedBg: string;
  segmentedActiveBg: string;
  divider: string;
  orbPrimary: string;
  orbSecondary: string;
}

export function useAuthTheme(): AuthPalette {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  if (isDark) {
    return {
      isDark: true,
      background: Colors.dark.background,
      backgroundSecondary: '#0F172A',
      card: '#111827',
      cardBorder: '#1E293B',
      inputBg: '#0F172A',
      inputFocusedBg: '#131C31',
      inputBorder: '#1E293B',
      inputFocusedBorder: '#3B82F6',
      textPrimary: Colors.dark.text,
      textSecondary: Colors.dark.textSecondary,
      textMuted: '#64748B',
      primary: '#3B82F6',
      primaryDark: '#2563EB',
      primaryLight: '#60A5FA',
      primarySubtle: 'rgba(37, 99, 235, 0.16)',
      primaryBorder: 'rgba(59, 130, 246, 0.35)',
      error: '#F87171',
      errorBg: 'rgba(239, 68, 68, 0.14)',
      success: '#34D399',
      successBg: 'rgba(16, 185, 129, 0.14)',
      warning: '#FBBF24',
      warningBg: 'rgba(245, 158, 11, 0.14)',
      segmentedBg: '#0F172A',
      segmentedActiveBg: '#1E293B',
      divider: '#1E293B',
      orbPrimary: 'rgba(59, 130, 246, 0.18)',
      orbSecondary: 'rgba(99, 102, 241, 0.14)',
    };
  }

  return {
    isDark: false,
    background: Colors.white,
    backgroundSecondary: '#F8FAFC',
    card: Colors.white,
    cardBorder: '#E2E8F0',
    inputBg: Colors.surfaceInput,
    inputFocusedBg: Colors.white,
    inputBorder: '#E2E8F0',
    inputFocusedBorder: Colors.primary,
    textPrimary: Colors.textPrimary,
    textSecondary: Colors.textSecondary,
    textMuted: Colors.textMuted,
    primary: Colors.primary,
    primaryDark: Colors.primaryDark,
    primaryLight: Colors.primaryLight,
    primarySubtle: Colors.primarySubtle,
    primaryBorder: Colors.primaryBorder,
    error: Colors.error,
    errorBg: Colors.errorLight,
    success: Colors.success,
    successBg: Colors.successLight,
    warning: Colors.warning,
    warningBg: Colors.warningLight,
    segmentedBg: '#F1F5F9',
    segmentedActiveBg: Colors.white,
    divider: Colors.divider,
    orbPrimary: 'rgba(37, 99, 235, 0.10)',
    orbSecondary: 'rgba(14, 165, 233, 0.09)',
  };
}
