import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { TOPIC_DEFAULT_CATEGORY } from '../constants/categories';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import { getDailyScripture } from '../data/topics';
import type { BibleTranslation, PrayerTopic } from '../types/prayer';

interface TopicDetailModalProps {
  visible: boolean;
  topic: PrayerTopic | null;
  onClose: () => void;
  onSavedToJar?: () => void;
}

export function TopicDetailModal({
  visible,
  topic,
  onClose,
  onSavedToJar,
}: TopicDetailModalProps) {
  const { theme, preferences, setPreferredTranslation, addPrayer } =
    usePrayer();
  const [translation, setTranslation] = useState<BibleTranslation>(
    preferences.preferredTranslation
  );
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [scriptureIndex, setScriptureIndex] = useState(0);
  const [showAllVerses, setShowAllVerses] = useState(false);

  useEffect(() => {
    if (visible && topic) {
      setTranslation(preferences.preferredTranslation);
      setSavedFeedback(false);
      setShowAllVerses(false);

      const daily = getDailyScripture(topic);
      const initialIdx = topic.scriptures.findIndex(
        (s) => s.reference === daily.reference
      );
      setScriptureIndex(initialIdx >= 0 ? initialIdx : 0);
    }
  }, [visible, topic, preferences.preferredTranslation]);

  if (!topic) return null;

  const isGold = topic.accentColor.toUpperCase() === '#C4A46B';
  const accent = isGold ? theme.highlight : theme.accent;
  const accentTint = isGold ? theme.highlightLight : theme.accentLight;

  const scriptures = topic.scriptures ?? [];
  const activeScripture = scriptures[scriptureIndex] ?? scriptures[0];
  const hasMultiple = scriptures.length > 1;

  const handleToggleTranslation = (next: BibleTranslation) => {
    setTranslation(next);
    setPreferredTranslation(next);
  };

  const handlePrevScripture = () => {
    if (!hasMultiple) return;
    setScriptureIndex((prev) => (prev - 1 + scriptures.length) % scriptures.length);
  };

  const handleNextScripture = () => {
    if (!hasMultiple) return;
    setScriptureIndex((prev) => (prev + 1) % scriptures.length);
  };

  const handleSaveToJar = () => {
    if (savedFeedback) return;
    addPrayer({
      text: topic.prayer,
      category: TOPIC_DEFAULT_CATEGORY[topic.id] ?? 'personal',
      topicId: topic.id,
      reference: activeScripture?.reference,
    });
    setSavedFeedback(true);
    onSavedToJar?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
          </View>

          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                {topic.title}
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {topic.subtitle}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Translation switcher */}
            <View
              style={[
                styles.segmented,
                { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
              ]}
            >
              {(['WEB', 'KJV'] as BibleTranslation[]).map((ver) => {
                const active = translation === ver;
                return (
                  <Pressable
                    key={ver}
                    onPress={() => handleToggleTranslation(ver)}
                    style={[
                      styles.segment,
                      active && {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          color: active ? theme.textPrimary : theme.textSecondary,
                          fontWeight: active ? '600' : '400',
                        },
                      ]}
                    >
                      {ver === 'WEB' ? 'WEB (British)' : 'KJV'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Scripture card */}
            {activeScripture && (
              <View
                style={[
                  styles.verseCard,
                  { backgroundColor: accentTint, borderLeftColor: accent },
                ]}
              >
                <Text style={[styles.verseText, { color: theme.textPrimary }]}>
                  “{activeScripture.verses[translation]}”
                </Text>

                <View style={styles.verseFooter}>
                  <Text style={[styles.reference, { color: theme.textSecondary }]}>
                    — {activeScripture.reference} ({translation})
                  </Text>

                  {hasMultiple && (
                    <View style={styles.verseNav}>
                      <Pressable
                        onPress={handlePrevScripture}
                        hitSlop={8}
                        accessibilityLabel="Previous verse"
                      >
                        <Ionicons
                          name="chevron-back"
                          size={18}
                          color={theme.textSecondary}
                        />
                      </Pressable>
                      <Text
                        style={[styles.verseCount, { color: theme.textSecondary }]}
                      >
                        {scriptureIndex + 1} / {scriptures.length}
                      </Text>
                      <Pressable
                        onPress={handleNextScripture}
                        hitSlop={8}
                        accessibilityLabel="Next verse"
                      >
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={theme.textSecondary}
                        />
                      </Pressable>
                    </View>
                  )}
                </View>

                {hasMultiple && (
                  <Pressable
                    onPress={() => setShowAllVerses((prev) => !prev)}
                    style={styles.toggleBankBtn}
                  >
                    <Text style={[styles.toggleBankText, { color: accent }]}>
                      {showAllVerses
                        ? 'Hide verse list'
                        : `See all ${scriptures.length} verses in this category`}
                    </Text>
                    <Ionicons
                      name={showAllVerses ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={accent}
                    />
                  </Pressable>
                )}

                {showAllVerses && hasMultiple && (
                  <View
                    style={[
                      styles.bankList,
                      { borderTopColor: theme.border },
                    ]}
                  >
                    {scriptures.map((item, idx) => {
                      const isSelected = idx === scriptureIndex;
                      return (
                        <Pressable
                          key={item.reference}
                          onPress={() => setScriptureIndex(idx)}
                          style={[
                            styles.bankItem,
                            isSelected && { backgroundColor: theme.surface },
                          ]}
                        >
                          <Text
                            style={[
                              styles.bankItemRef,
                              {
                                color: isSelected ? accent : theme.textPrimary,
                                fontWeight: isSelected ? '700' : '500',
                              },
                            ]}
                          >
                            {item.reference}
                          </Text>
                          {isSelected && (
                            <Ionicons
                              name="checkmark"
                              size={15}
                              color={accent}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            )}

            {/* Prayer inspiration */}
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              A SHORT PRAYER
            </Text>
            <View
              style={[
                styles.prayerCard,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.prayerText, { color: theme.textPrimary }]}>
                {topic.prayer}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={handleSaveToJar}
              style={({ pressed }) => [
                styles.saveBtn,
                {
                  backgroundColor: savedFeedback ? accentTint : theme.accent,
                  borderColor: savedFeedback ? accent : 'transparent',
                  borderWidth: savedFeedback ? 1 : 0,
                  opacity: pressed && !savedFeedback ? 0.86 : 1,
                },
              ]}
            >
              <Ionicons
                name={savedFeedback ? 'checkmark-circle' : 'bookmark-outline'}
                size={19}
                color={savedFeedback ? accent : theme.white}
              />
              <Text
                style={[
                  styles.saveBtnText,
                  { color: savedFeedback ? theme.textPrimary : theme.white },
                ]}
              >
                {savedFeedback ? 'Saved to My Jar' : 'Save to My Jar'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: '88%',
  },
  handleRow: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 23,
    lineHeight: 29,
  },
  subtitle: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    marginTop: 4,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radii.pill,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  segmentText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
  },
  verseCard: {
    borderLeftWidth: 3,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  verseText: {
    fontFamily: typography.serifItalicFamily,
    fontSize: typography.sizes.verse,
    lineHeight: typography.lineHeights.verse,
  },
  verseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    gap: 8,
  },
  reference: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '600',
    letterSpacing: 0.3,
    flexShrink: 1,
  },
  verseNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verseCount: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
  },
  toggleBankBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  toggleBankText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '600',
  },
  bankList: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: radii.sm,
  },
  bankItemRef: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
  },
  sectionLabel: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.label,
    fontWeight: '600',
    letterSpacing: 0.9,
    marginBottom: spacing.sm,
  },
  prayerCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  prayerText: {
    fontFamily: typography.serifFamily,
    fontSize: 16,
    lineHeight: 26,
  },
  footer: {
    marginTop: spacing.md,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radii.pill,
  },
  saveBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '600',
  },
});
