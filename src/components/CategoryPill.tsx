import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  getCategoryLabel,
  getCategoryTone,
} from '../constants/categories';
import { radii, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';

interface CategoryPillProps {
  categoryId: string;
  labelOverride?: string;
  selected?: boolean;
  onPress?: () => void;
  size?: 'sm' | 'md';
}

export function CategoryPill({
  categoryId,
  labelOverride,
  selected = false,
  onPress,
  size = 'sm',
}: CategoryPillProps) {
  const { theme } = usePrayer();
  const label = labelOverride ?? getCategoryLabel(categoryId);
  const tone = getCategoryTone(categoryId);

  const bgColor = selected
    ? tone === 'gold'
      ? theme.highlight
      : theme.accent
    : tone === 'gold'
    ? theme.highlightLight
    : theme.accentLight;

  const textColor = selected
    ? theme.white
    : tone === 'gold'
    ? theme.textPrimary
    : theme.textPrimary;

  const dotColor = selected
    ? theme.white
    : tone === 'gold'
    ? theme.highlight
    : theme.accent;

  const content = (
    <View
      style={[
        styles.pill,
        size === 'md' ? styles.pillMd : styles.pillSm,
        {
          backgroundColor: bgColor,
          borderColor: selected ? 'transparent' : theme.border,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text
        style={[
          styles.label,
          size === 'md' ? styles.labelMd : styles.labelSm,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
        accessibilityRole="button"
        accessibilityState={{ selected }}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pillSm: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  pillMd: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    gap: 7,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: typography.sansFamily,
    fontWeight: '500',
  },
  labelSm: {
    fontSize: typography.sizes.label,
    letterSpacing: 0.2,
  },
  labelMd: {
    fontSize: typography.sizes.caption,
  },
});
