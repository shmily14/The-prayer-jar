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

  useEffect(() => {
    if (visible) {
      setTranslation(preferences.preferredTranslation);
      setSavedFeedback(false);
    }
  }, [visible, preferences.preferredTranslation]);

  if (!topic) return null;

  const isGold = topic.accentColor.toUpperCase() === '#C4A46B';
  const accent = isGold ? theme.highlight : theme.accent;
  const accentTint = isGold ? theme.highlightLight : theme.accentLight;

  const handleToggleTranslation = (next: BibleTranslation) => {
    setTranslation(next);
    setPreferredTranslation(next);
  };

  const handleSaveToJar = () => {
    if (savedFeedback) return;
    addPrayer({
      text: topic.prayer,
      category: TOPIC_DEFAULT_CATEGORY[topic.id] ?? 'personal',
      topicId: topic.id,
      reference: topic.reference,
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
            <View
              style={[
                styles.verseCard,
                { backgroundColor: accentTint, borderLeftColor: accent },
              ]}
            >
              <Text style={[styles.verseText, { color: theme.textPrimary }]}>
                “{topic.verses[translation]}”
              </Text>
              <Text style={[styles.reference, { color: theme.textSecondary }]}>
                — {topic.reference} ({translation})
              </Text>
            </View>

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
  reference: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginTop: spacing.md,
    textAlign: 'right',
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
