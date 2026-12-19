/**
 * LoadingIndicator Component ('src/components/auth/LoadingIndicator.tsx')
 *
 * Clean, lightweight animated loading indicator for buttons and inline auth states.
 */

import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuthTheme } from './authTheme';

export interface LoadingIndicatorProps {
  size?: 'small' | 'large';
  color?: string;
  label?: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  size = 'small',
  color,
  label,
}) => {
  const theme = useAuthTheme();
  const resolvedColor = color ?? theme.primary;

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={resolvedColor} />
      {label ? (
        <Text style={[styles.label, { color: color ?? theme.textSecondary }]}>{label}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
});
