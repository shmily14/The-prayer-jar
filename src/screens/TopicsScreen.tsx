import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ScreenHeader } from '../components/ScreenHeader';
import { TopicDetailModal } from '../components/TopicDetailModal';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import { PRAYER_TOPICS } from '../data/topics';
import type { PrayerTopic } from '../types/prayer';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TOPIC_ICONS: Record<string, IconName> = {
  'anxious-or-overwhelmed': 'cloud-outline',
  'grateful-and-thankful': 'sunny-outline',
  'need-wisdom': 'compass-outline',
  'lonely-or-discouraged': 'heart-outline',
  'grief-and-comfort': 'water-outline',
  'peace-for-sleep': 'moon-outline',
  'strength-and-courage': 'shield-checkmark-outline',
  'praying-for-family': 'home-outline',
};

export function TopicsScreen() {
  const { theme, preferences } = usePrayer();
  const [selectedTopic, setSelectedTopic] = useState<PrayerTopic | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);

  const handleSavedToJar = () => {
    setBannerVisible(true);
    setTimeout(() => setBannerVisible(false), 2800);
  };

  const renderTopicCard = ({ item }: { item: PrayerTopic }) => {
    const isGold = item.accentColor.toUpperCase() === '#C4A46B';
    const accent = isGold ? theme.highlight : theme.accent;
    const iconBg = isGold ? theme.highlightLight : theme.accentLight;
    const iconName = TOPIC_ICONS[item.id] ?? 'book-outline';

    return (
      <Pressable
        onPress={() => setSelectedTopic(item)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderTopColor: accent,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${item.reference}`}
      >
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={iconName} size={20} color={accent} />
        </View>
        <Text
          style={[styles.cardTitle, { color: theme.textPrimary }]}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text
          style={[styles.cardSubtitle, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {item.subtitle}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={[styles.reference, { color: accent }]}>
            {item.reference}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={theme.textTertiary} />
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScreenHeader
        title="Topics"
        subtitle={`Scripture (${preferences.preferredTranslation}) & short prayers for the moment`}
      />

      {bannerVisible ? (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: theme.accentLight,
              borderColor: theme.accent,
            },
          ]}
        >
          <Ionicons name="checkmark-circle" size={16} color={theme.accent} />
          <Text style={[styles.toastText, { color: theme.textPrimary }]}>
            Saved to My Jar
          </Text>
        </View>
      ) : null}

      <FlatList
        data={PRAYER_TOPICS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderTopicCard}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
      />

      <TopicDetailModal
        visible={Boolean(selectedTopic)}
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
        onSavedToJar={handleSavedToJar}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  toastText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '600',
  },
  gridContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    gap: 12,
  },
  row: {
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: 3,
    padding: 14,
    minHeight: 162,
    justifyContent: 'space-between',
    shadowColor: '#2A251D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reference: {
    fontFamily: typography.sansFamily,
    fontSize: 11,
    fontWeight: '600',
  },
});
