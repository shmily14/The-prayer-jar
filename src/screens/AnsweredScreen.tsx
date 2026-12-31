import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CategoryPill } from '../components/CategoryPill';
import { EmptyState } from '../components/EmptyState';
import { MarkAnsweredModal } from '../components/MarkAnsweredModal';
import { ScreenHeader } from '../components/ScreenHeader';
import { SearchBar } from '../components/SearchBar';
import { getCategoryLabel, PRAYER_CATEGORIES } from '../constants/categories';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import type { PrayerEntry } from '../types/prayer';
import { formatDisplayDate, formatMonthYear } from '../utils/dates';

interface TimelineSection {
  title: string;
  data: PrayerEntry[];
}

export function AnsweredScreen() {
  const {
    theme,
    answeredPrayers,
    updateTestimony,
    restoreToJar,
    deletePrayer,
  } = usePrayer();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEntry, setEditingEntry] = useState<PrayerEntry | null>(null);

  const availableCategories = useMemo(() => {
    const usedIds = new Set(answeredPrayers.map((p) => p.category));
    return PRAYER_CATEGORIES.filter((c) => usedIds.has(c.id));
  }, [answeredPrayers]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAnswered = useMemo(() => {
    return answeredPrayers.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        entry.text,
        entry.answerNote ?? '',
        entry.reference ?? '',
        getCategoryLabel(entry.category),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [answeredPrayers, selectedCategory, normalizedQuery]);

  const sections = useMemo<TimelineSection[]>(() => {
    const groups = new Map<string, PrayerEntry[]>();
    filteredAnswered.forEach((entry) => {
      const label = formatMonthYear(entry.answeredAt ?? entry.updatedAt);
      const list = groups.get(label) ?? [];
      list.push(entry);
      groups.set(label, list);
    });
    return Array.from(groups.entries()).map(([title, data]) => ({
      title,
      data,
    }));
  }, [filteredAnswered]);

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const handleRestore = (entry: PrayerEntry) => {
    Alert.alert(
      'Return to My Jar?',
      'This prayer will move back to your active list and clear its answered note.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Return',
          onPress: () => restoreToJar(entry.id),
        },
      ]
    );
  };

  const handleDelete = (entry: PrayerEntry) => {
    Alert.alert(
      'Remove answered prayer?',
      'This entry and its testimony note will be removed from your device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deletePrayer(entry.id),
        },
      ]
    );
  };

  const subtitle =
    answeredPrayers.length === 0
      ? 'A praise wall of God’s faithfulness over time'
      : answeredPrayers.length === 1
      ? '1 answered prayer remembered'
      : `${answeredPrayers.length} answered prayers remembered`;

  const renderItem = ({
    item,
    index,
    section,
  }: {
    item: PrayerEntry;
    index: number;
    section: TimelineSection;
  }) => {
    const isLastInSection = index === section.data.length - 1;
    return (
      <View style={styles.timelineRow}>
        {/* Vertical timeline rail & muted-gold node */}
        <View style={styles.railCol}>
          <View
            style={[
              styles.node,
              {
                backgroundColor: theme.highlight,
                borderColor: theme.background,
              },
            ]}
          />
          {!isLastInSection ? (
            <View style={[styles.rail, { backgroundColor: theme.border }]} />
          ) : null}
        </View>

        {/* Answered card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.answeredDateRow}>
              <Ionicons name="sparkles" size={13} color={theme.highlight} />
              <Text style={[styles.answeredDate, { color: theme.highlight }]}>
                Answered {formatDisplayDate(item.answeredAt ?? item.updatedAt)}
              </Text>
            </View>
            <CategoryPill categoryId={item.category} />
          </View>

          {item.reference ? (
            <Text style={[styles.refText, { color: theme.accent }]}>
              {item.reference}
            </Text>
          ) : null}

          <Text style={[styles.prayerText, { color: theme.textPrimary }]}>
            {item.text}
          </Text>

          {item.answerNote ? (
            <View
              style={[
                styles.testimonyBox,
                {
                  backgroundColor: theme.highlightLight,
                  borderLeftColor: theme.highlight,
                },
              ]}
            >
              <Text style={[styles.testimonyLabel, { color: theme.textSecondary }]}>
                TESTIMONY
              </Text>
              <Text style={[styles.testimonyText, { color: theme.textPrimary }]}>
                {item.answerNote}
              </Text>
            </View>
          ) : null}

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <Text style={[styles.addedText, { color: theme.textTertiary }]}>
              Added {formatDisplayDate(item.createdAt)}
            </Text>
            <View style={styles.actions}>
              <Pressable
                onPress={() => setEditingEntry(item)}
                hitSlop={8}
                accessibilityLabel="Edit testimony"
              >
                <Text style={[styles.actionLink, { color: theme.accent }]}>
                  {item.answerNote ? 'Edit note' : 'Add note'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => handleRestore(item)}
                hitSlop={8}
                accessibilityLabel="Move back to jar"
              >
                <Ionicons
                  name="arrow-undo-outline"
                  size={17}
                  color={theme.textSecondary}
                />
              </Pressable>
              <Pressable
                onPress={() => handleDelete(item)}
                hitSlop={8}
                accessibilityLabel="Delete answered prayer"
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={theme.textTertiary}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScreenHeader title="Answered" subtitle={subtitle} />

      {answeredPrayers.length > 0 ? (
        <>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search prayers, testimonies, or tags..."
          />
          {availableCategories.length > 0 ? (
            <View style={styles.filterContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                <Pressable
                  onPress={() => setSelectedCategory('all')}
                  style={[
                    styles.allChip,
                    {
                      backgroundColor:
                        selectedCategory === 'all'
                          ? theme.highlight
                          : theme.surfaceMuted,
                      borderColor:
                        selectedCategory === 'all' ? 'transparent' : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.allChipText,
                      {
                        color:
                          selectedCategory === 'all'
                            ? theme.white
                            : theme.textPrimary,
                      },
                    ]}
                  >
                    All ({answeredPrayers.length})
                  </Text>
                </Pressable>
                {availableCategories.map((cat) => (
                  <CategoryPill
                    key={cat.id}
                    categoryId={cat.id}
                    labelOverride={getCategoryLabel(cat.id)}
                    selected={selectedCategory === cat.id}
                    onPress={() =>
                      setSelectedCategory((prev) =>
                        prev === cat.id ? 'all' : cat.id
                      )
                    }
                    size="md"
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </>
      ) : null}

      {answeredPrayers.length === 0 ? (
        <EmptyState
          icon="sparkles-outline"
          title="Your Praise Wall awaits"
          body="When a prayer in My Jar is answered, mark it as answered to preserve the date and your testimony note here."
          tone="gold"
        />
      ) : filteredAnswered.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No matching answered prayers"
          body="Try a different keyword or clear your filters to browse your full Praise Wall."
          actionLabel="Clear Filters"
          onAction={handleClearFilters}
          tone="gold"
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section }) => (
            <Text
              style={[
                styles.sectionHeader,
                {
                  color: theme.textSecondary,
                  backgroundColor: theme.background,
                },
              ]}
            >
              {section.title.toUpperCase()}
            </Text>
          )}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      )}

      <MarkAnsweredModal
        visible={Boolean(editingEntry)}
        prayer={editingEntry}
        mode="edit"
        onClose={() => setEditingEntry(null)}
        onConfirm={(id, answeredAt, answerNote) =>
          updateTestimony(id, answeredAt, answerNote)
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  filterContainer: {
    marginBottom: spacing.xs,
  },
  filterRow: {
    paddingHorizontal: spacing.lg,
    gap: 8,
    alignItems: 'center',
  },
  allChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  allChipText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sectionHeader: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.label,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingLeft: 24,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  railCol: {
    width: 24,
    alignItems: 'center',
  },
  node: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    marginTop: 18,
    zIndex: 1,
  },
  rail: {
    width: 2,
    flex: 1,
    marginTop: -2,
    marginBottom: -18,
  },
  card: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    marginBottom: 14,
    shadowColor: '#2A251D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  answeredDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  answeredDate: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    fontWeight: '600',
  },
  refText: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 5,
  },
  prayerText: {
    fontFamily: typography.serifFamily,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  testimonyBox: {
    borderLeftWidth: 3,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
    marginBottom: spacing.sm,
  },
  testimonyLabel: {
    fontFamily: typography.sansFamily,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  testimonyText: {
    fontFamily: typography.serifItalicFamily,
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    marginTop: 4,
  },
  addedText: {
    fontFamily: typography.sansFamily,
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionLink: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    fontWeight: '600',
  },
});
