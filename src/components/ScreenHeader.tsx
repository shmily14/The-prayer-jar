import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, rightSlot }: ScreenHeaderProps) {
  const { theme } = usePrayer();

  return (
    <View style={styles.container}>
      <View style={styles.textColumn}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  textColumn: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: typography.sizes.display,
    lineHeight: 34,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    lineHeight: 19,
    marginTop: 4,
  },
  rightSlot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
