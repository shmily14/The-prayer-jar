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

import { PRAYER_CATEGORIES } from '../constants/categories';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import type { PrayerEntry } from '../types/prayer';
import { CategoryPill } from './CategoryPill';

interface PrayerFormModalProps {
  visible: boolean;
  editingPrayer: PrayerEntry | null;
  onClose: () => void;
  onSave: (text: string, category: string, editingId?: string) => void;
}

export function PrayerFormModal({
  visible,
  editingPrayer,
  onClose,
  onSave,
}: PrayerFormModalProps) {
  const { theme } = usePrayer();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('personal');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setText(editingPrayer?.text ?? '');
      setCategory(editingPrayer?.category ?? 'personal');
      setError(null);
    }
  }, [visible, editingPrayer]);

  const handleSave = () => {
    if (text.trim().length === 0) {
      setError('Write a few words for your prayer before saving.');
      return;
    }
    onSave(text.trim(), category, editingPrayer?.id);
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
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              {editingPrayer ? 'Edit Prayer' : 'Add to My Jar'}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              YOUR PRAYER
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.background,
                  borderColor: error ? theme.danger : theme.border,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="Write what is on your heart..."
              placeholderTextColor={theme.textTertiary}
              multiline
              textAlignVertical="top"
              value={text}
              onChangeText={(value) => {
                setText(value);
                if (error) setError(null);
              }}
              autoFocus={!editingPrayer}
            />
            {error ? (
              <Text style={[styles.error, { color: theme.danger }]}>
                {error}
              </Text>
            ) : null}

            <Text
              style={[
                styles.label,
                { color: theme.textSecondary, marginTop: spacing.lg },
              ]}
            >
              CATEGORY
            </Text>
            <View style={styles.categoriesWrap}>
              {PRAYER_CATEGORIES.map((cat) => (
                <CategoryPill
                  key={cat.id}
                  categoryId={cat.id}
                  selected={category === cat.id}
                  onPress={() => setCategory(cat.id)}
                  size="md"
                />
              ))}
            </View>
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
              onPress={handleSave}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: theme.accent,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: theme.white }]}>
                {editingPrayer ? 'Save Changes' : 'Fold Into Jar'}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 22,
  },
  label: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.label,
    fontWeight: '600',
    letterSpacing: 0.9,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 120,
    fontFamily: typography.serifFamily,
    fontSize: 16,
    lineHeight: 24,
  },
  error: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    marginTop: 6,
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: spacing.md,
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
    flex: 1.5,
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
