import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import type { PrayerEntry } from '../types/prayer';
import {
  formatDisplayDate,
  getLocalDateString,
  getYesterdayDateString,
  isValidDateString,
} from '../utils/dates';

interface MarkAnsweredModalProps {
  visible: boolean;
  prayer: PrayerEntry | null;
  mode?: 'mark' | 'edit';
  onClose: () => void;
  onConfirm: (id: string, answeredAt: string, answerNote?: string) => void;
}

export function MarkAnsweredModal({
  visible,
  prayer,
  mode = 'mark',
  onClose,
  onConfirm,
}: MarkAnsweredModalProps) {
  const { theme } = usePrayer();
  const [dateInput, setDateInput] = useState(getLocalDateString());
  const [note, setNote] = useState('');
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && prayer) {
      setDateInput(prayer.answeredAt ?? getLocalDateString());
      setNote(prayer.answerNote ?? '');
      setDateError(null);
    }
  }, [visible, prayer]);

  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();

  const handleConfirm = () => {
    if (!prayer) return;
    const trimmedDate = dateInput.trim();
    if (!isValidDateString(trimmedDate)) {
      setDateError('Please enter a valid date as YYYY-MM-DD.');
      return;
    }
    onConfirm(prayer.id, trimmedDate, note.trim() || undefined);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
      >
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
            <View style={styles.titleRow}>
              <Ionicons name="sparkles-outline" size={20} color={theme.highlight} />
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                {mode === 'edit' ? 'Edit Testimony' : 'Mark as Answered'}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {prayer ? (
              <View
                style={[
                  styles.quoteBox,
                  {
                    backgroundColor: theme.highlightLight,
                    borderLeftColor: theme.highlight,
                  },
                ]}
              >
                <Text
                  style={[styles.quoteText, { color: theme.textPrimary }]}
                  numberOfLines={4}
                >
                  {prayer.text}
                </Text>
              </View>
            ) : null}

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              DATE ANSWERED
            </Text>
            <View style={styles.quickDates}>
              <Pressable
                onPress={() => {
                  setDateInput(today);
                  setDateError(null);
                }}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor:
                      dateInput === today ? theme.highlight : theme.surfaceMuted,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    {
                      color:
                        dateInput === today ? theme.white : theme.textPrimary,
                    },
                  ]}
                >
                  Today
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setDateInput(yesterday);
                  setDateError(null);
                }}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor:
                      dateInput === yesterday
                        ? theme.highlight
                        : theme.surfaceMuted,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    {
                      color:
                        dateInput === yesterday
                          ? theme.white
                          : theme.textPrimary,
                    },
                  ]}
                >
                  Yesterday
                </Text>
              </Pressable>
              {isValidDateString(dateInput) ? (
                <Text
                  style={[styles.datePreview, { color: theme.textSecondary }]}
                >
                  {formatDisplayDate(dateInput)}
                </Text>
              ) : null}
            </View>
            <TextInput
              style={[
                styles.dateInput,
                {
                  backgroundColor: theme.background,
                  borderColor: dateError ? theme.danger : theme.border,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textTertiary}
              value={dateInput}
              onChangeText={(value) => {
                setDateInput(value);
                if (dateError) setDateError(null);
              }}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
            {dateError ? (
              <Text style={[styles.error, { color: theme.danger }]}>
                {dateError}
              </Text>
            ) : null}

            <Text
              style={[
                styles.label,
                { color: theme.textSecondary, marginTop: spacing.lg },
              ]}
            >
              TESTIMONY NOTE (OPTIONAL)
            </Text>
            <TextInput
              style={[
                styles.noteInput,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="How did God answer this prayer?"
              placeholderTextColor={theme.textTertiary}
              multiline
              textAlignVertical="top"
              value={note}
              onChangeText={setNote}
            />
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              onPress={onClose}
              style={[
                styles.secondaryBtn,
                { borderColor: theme.border, backgroundColor: theme.background },
              ]}
            >
              <Text
                style={[styles.secondaryBtnText, { color: theme.textSecondary }]}
              >
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleConfirm}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: theme.highlight,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: theme.white }]}>
                {mode === 'edit' ? 'Save Note' : 'Move to Praise Wall'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '90%',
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 21,
  },
  quoteBox: {
    borderLeftWidth: 3,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.lg,
  },
  quoteText: {
    fontFamily: typography.serifItalicFamily,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.label,
    fontWeight: '600',
    letterSpacing: 0.9,
    marginBottom: spacing.sm,
  },
  quickDates: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  quickChipText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '500',
  },
  datePreview: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    marginLeft: 'auto',
  },
  dateInput: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
  },
  error: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    marginTop: 6,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    minHeight: 96,
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: spacing.md,
  },
  secondaryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '500',
  },
  primaryBtn: {
    flex: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: radii.pill,
  },
  primaryBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '600',
  },
});
