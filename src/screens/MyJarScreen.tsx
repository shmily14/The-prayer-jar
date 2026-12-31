import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CategoryPill } from '../components/CategoryPill';
import { EmptyState } from '../components/EmptyState';
import { MarkAnsweredModal } from '../components/MarkAnsweredModal';
import { PrayerFormModal } from '../components/PrayerFormModal';
import { ScreenHeader } from '../components/ScreenHeader';
import { SearchBar } from '../components/SearchBar';
import { getCategoryLabel, PRAYER_CATEGORIES } from '../constants/categories';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import type { PrayerEntry } from '../types/prayer';
import { formatDisplayDate } from '../utils/dates';

export function MyJarScreen() {
  const {
    theme,
    activePrayers,
    addPrayer,
    updatePrayer,
    deletePrayer,
    markAsAnswered,
  } = usePrayer();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingPrayer, setEditingPrayer] = useState<PrayerEntry | null>(null);
  const [answeringPrayer, setAnsweringPrayer] = useState<PrayerEntry | null>(
    null
  );

  // Only show filter chips for categories currently in use (plus "All") to keep UI serene.
  const availableCategories = useMemo(() => {
    const usedIds = new Set(activePrayers.map((p) => p.category));
    return PRAYER_CATEGORIES.filter((c) => usedIds.has(c.id));
  }, [activePrayers]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPrayers = useMemo(() => {
    return activePrayers.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        entry.text,
        entry.reference ?? '',
        getCategoryLabel(entry.category),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activePrayers, selectedCategory, normalizedQuery]);

  const hasFilters = selectedCategory !== 'all' || normalizedQuery.length > 0;

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const handleOpenAdd = () => {
    setEditingPrayer(null);
    setFormVisible(true);
  };

  const handleOpenEdit = (entry: PrayerEntry) => {
    setEditingPrayer(entry);
    setFormVisible(true);
  };

  const handleSavePrayer = (
    text: string,
    category: string,
    editingId?: string
  ) => {
    if (editingId) {
      updatePrayer({ id: editingId, text, category });
    } else {
      addPrayer({ text, category });
    }
  };

  const handleDelete = (entry: PrayerEntry) => {
    Alert.alert(
      'Remove prayer?',
      'This prayer will be removed from your device.',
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
    activePrayers.length === 0
      ? 'A quiet place for what you are lifting up'
      : activePrayers.length === 1
      ? '1 active prayer held in your jar'
      : `${activePrayers.length} active prayers held in your jar`;

  const renderPrayerCard = ({ item }: { item: PrayerEntry }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.cardTop}>
        <CategoryPill categoryId={item.category} />
        <Text style={[styles.dateText, { color: theme.textTertiary }]}>
          {formatDisplayDate(item.createdAt)}
        </Text>
      </View>

      {item.reference ? (
        <View style={styles.refRow}>
          <Ionicons name="book-outline" size={12} color={theme.accent} />
          <Text style={[styles.refText, { color: theme.accent }]}>
            {item.reference}
          </Text>
        </View>
      ) : null}

      <Text style={[styles.prayerText, { color: theme.textPrimary }]}>
        {item.text}
      </Text>

      <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
        <View style={styles.iconActions}>
          <Pressable
            onPress={() => handleOpenEdit(item)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            accessibilityLabel="Edit prayer"
          >
            <Ionicons
              name="pencil-outline"
              size={18}
              color={theme.textSecondary}
            />
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            accessibilityLabel="Delete prayer"
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={theme.textTertiary}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setAnsweringPrayer(item)}
          style={({ pressed }) => [
            styles.answeredBtn,
            {
              backgroundColor: theme.highlightLight,
              borderColor: theme.highlight,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={16}
            color={theme.highlight}
          />
          <Text style={[styles.answeredBtnText, { color: theme.textPrimary }]}>
            Mark as Answered
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScreenHeader title="My Jar" subtitle={subtitle} />

      {activePrayers.length > 0 ? (
        <>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search prayers, tags, or Scripture..."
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
                          ? theme.accent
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
                    All ({activePrayers.length})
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

      {activePrayers.length === 0 ? (
        <EmptyState
          icon="leaf-outline"
          title="Your jar is quiet for now"
          body="Write down a prayer request, or visit Topics to fold a Scripture-inspired prayer into your jar."
          actionLabel="Add Your First Prayer"
          onAction={handleOpenAdd}
          tone="sage"
        />
      ) : filteredPrayers.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No matching prayers"
          body={
            hasFilters
              ? 'Try a different keyword or clear your active filters to see everything in your jar.'
              : 'Add a prayer request to get started.'
          }
          actionLabel="Clear Filters"
          onAction={handleClearFilters}
          tone="sage"
        />
      ) : (
        <FlatList
          data={filteredPrayers}
          keyExtractor={(item) => item.id}
          renderItem={renderPrayerCard}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Floating Add Button */}
      <Pressable
        onPress={handleOpenAdd}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.accent,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
        accessibilityLabel="Add prayer"
      >
        <Ionicons name="add" size={22} color={theme.white} />
        <Text style={[styles.fabText, { color: theme.white }]}>Add Prayer</Text>
      </Pressable>

      <PrayerFormModal
        visible={formVisible}
        editingPrayer={editingPrayer}
        onClose={() => setFormVisible(false)}
        onSave={handleSavePrayer}
      />

      <MarkAnsweredModal
        visible={Boolean(answeringPrayer)}
        prayer={answeringPrayer}
        mode="mark"
        onClose={() => setAnsweringPrayer(null)}
        onConfirm={(id, answeredAt, answerNote) =>
          markAsAnswered({ id, answeredAt, answerNote })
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
    marginBottom: spacing.sm,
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
    paddingTop: spacing.xs,
    paddingBottom: 100,
    gap: 14,
  },
  card: {
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    shadowColor: '#2A251D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dateText: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  refText: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  prayerText: {
    fontFamily: typography.serifFamily,
    fontSize: 16,
    lineHeight: 25,
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    padding: 4,
  },
  answeredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  answeredBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: radii.pill,
    shadowColor: '#1E2A22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  fabText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '600',
  },
});
