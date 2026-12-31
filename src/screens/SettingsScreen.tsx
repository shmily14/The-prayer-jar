import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ScreenHeader } from '../components/ScreenHeader';
import { radii, spacing, typography } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import { formatPrayersBackupText } from '../storage';
import type { BibleTranslation } from '../types/prayer';

export function SettingsScreen() {
  const {
    theme,
    isDark,
    entries,
    activePrayers,
    answeredPrayers,
    preferences,
    setThemeMode,
    setPreferredTranslation,
  } = usePrayer();

  const [previewVisible, setPreviewVisible] = useState(false);

  const backupText = formatPrayersBackupText(entries);

  const handleExportBackup = async () => {
    try {
      await Share.share({
        title: 'The Prayer Jar Backup',
        message: backupText,
      });
    } catch {
      Alert.alert(
        'Could not open share sheet',
        'You can preview and copy your backup text directly below.'
      );
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScreenHeader
        title="Settings"
        subtitle="Quietly stored offline — only on this device"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Appearance */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          APPEARANCE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: isDark
                    ? theme.highlightLight
                    : theme.accentLight,
                },
              ]}
            >
              <Ionicons
                name={isDark ? 'moon-outline' : 'sunny-outline'}
                size={20}
                color={isDark ? theme.highlight : theme.accent}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                Evening Dark Mode
              </Text>
              <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                {isDark
                  ? 'Soft candlelit tones for quiet nights'
                  : 'Currently using Warm Parchment'}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={(value) => setThemeMode(value ? 'dark' : 'light')}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor={theme.white}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.themeChoices}>
            <Pressable
              onPress={() => setThemeMode('light')}
              style={[
                styles.themeTile,
                {
                  backgroundColor: '#FAF6F0',
                  borderColor: !isDark ? theme.accent : theme.border,
                  borderWidth: !isDark ? 2 : 1,
                },
              ]}
            >
              <View style={styles.swatchRow}>
                <View style={[styles.swatchDot, { backgroundColor: '#6B8E78' }]} />
                <View style={[styles.swatchDot, { backgroundColor: '#C4A46B' }]} />
              </View>
              <Text style={[styles.themeTileLabel, { color: '#2F332E' }]}>
                Warm Parchment
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setThemeMode('dark')}
              style={[
                styles.themeTile,
                {
                  backgroundColor: '#191D1A',
                  borderColor: isDark ? theme.highlight : theme.border,
                  borderWidth: isDark ? 2 : 1,
                },
              ]}
            >
              <View style={styles.swatchRow}>
                <View style={[styles.swatchDot, { backgroundColor: '#86AA93' }]} />
                <View style={[styles.swatchDot, { backgroundColor: '#D3B57E' }]} />
              </View>
              <Text style={[styles.themeTileLabel, { color: '#F2ECE1' }]}>
                Evening Dark
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Scripture Translation */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          DEFAULT BIBLE TRANSLATION
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {(['WEB', 'KJV'] as BibleTranslation[]).map((ver, idx) => {
            const active = preferences.preferredTranslation === ver;
            return (
              <React.Fragment key={ver}>
                {idx > 0 ? (
                  <View
                    style={[styles.divider, { backgroundColor: theme.border }]}
                  />
                ) : null}
                <Pressable
                  onPress={() => setPreferredTranslation(ver)}
                  style={styles.row}
                >
                  <View style={styles.rowText}>
                    <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                      {ver === 'WEB'
                        ? 'World English Bible (WEB)'
                        : 'King James Version (KJV)'}
                    </Text>
                    <Text
                      style={[styles.rowSub, { color: theme.textSecondary }]}
                    >
                      {ver === 'WEB'
                        ? 'British Edition — clear modern phrasing ("the LORD")'
                        : 'Classic 1611 public-domain wording'}
                    </Text>
                  </View>
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={active ? theme.accent : theme.textTertiary}
                  />
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>

        {/* Backup */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          LOCAL BACKUP
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.accent }]}>
                {activePrayers.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Active in Jar
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.highlight }]}>
                {answeredPrayers.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Answered
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleExportBackup}
            style={({ pressed }) => [
              styles.exportBtn,
              {
                backgroundColor: theme.accent,
                opacity: pressed ? 0.86 : 1,
              },
            ]}
          >
            <Ionicons name="share-outline" size={19} color={theme.white} />
            <Text style={[styles.exportBtnText, { color: theme.white }]}>
              Export Prayers as Plain Text
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPreviewVisible(true)}
            style={({ pressed }) => [
              styles.previewBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <Text style={[styles.previewBtnText, { color: theme.textSecondary }]}>
              Preview backup text
            </Text>
          </Pressable>
        </View>

        {/* Offline Assurance Footer */}
        <View style={styles.aboutBox}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color={theme.accent}
          />
          <Text style={[styles.aboutTitle, { color: theme.textPrimary }]}>
            The Prayer Jar
          </Text>
          <Text style={[styles.aboutBody, { color: theme.textSecondary }]}>
            No ads · No accounts · No cloud backend{'\n'}
            Your prayers never leave this device.{'\n'}
            Scripture: WEB (British Edition) & KJV — Public Domain.{'\n'}
            Typeface: Lora (SIL Open Font License).
          </Text>
        </View>
      </ScrollView>

      {/* Plain-text backup preview modal */}
      <Modal
        visible={previewVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
          <View
            style={[
              styles.previewSheet,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.previewHeader}>
              <Text style={[styles.previewTitle, { color: theme.textPrimary }]}>
                Plain Text Backup
              </Text>
              <Pressable
                onPress={() => setPreviewVisible(false)}
                hitSlop={10}
              >
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>
            <ScrollView
              style={[
                styles.previewScroll,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
              showsVerticalScrollIndicator
            >
              <Text
                selectable
                style={[styles.previewCode, { color: theme.textPrimary }]}
              >
                {backupText}
              </Text>
            </ScrollView>
            <Pressable
              onPress={handleExportBackup}
              style={[styles.exportBtn, { backgroundColor: theme.accent }]}
            >
              <Ionicons name="share-outline" size={18} color={theme.white} />
              <Text style={[styles.exportBtnText, { color: theme.white }]}>
                Share / Save File
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sectionLabel: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.label,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingLeft: 4,
  },
  card: {
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    shadowColor: '#2A251D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '600',
  },
  rowSub: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
  themeChoices: {
    flexDirection: 'row',
    gap: 10,
  },
  themeTile: {
    flex: 1,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 6,
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  themeTileLabel: {
    fontFamily: typography.serifMediumFamily,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 28,
    lineHeight: 34,
  },
  statLabel: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    marginTop: 2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 36,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radii.pill,
  },
  exportBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.body,
    fontWeight: '600',
  },
  previewBtn: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 2,
  },
  previewBtnText: {
    fontFamily: typography.sansFamily,
    fontSize: typography.sizes.caption,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  aboutBox: {
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  aboutTitle: {
    fontFamily: typography.serifMediumFamily,
    fontSize: 16,
  },
  aboutBody: {
    fontFamily: typography.sansFamily,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  previewSheet: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    maxHeight: '82%',
    gap: 14,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewTitle: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 20,
  },
  previewScroll: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.md,
    padding: spacing.md,
    maxHeight: 340,
  },
  previewCode: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
  },
});
