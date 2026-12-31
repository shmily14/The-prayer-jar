import AsyncStorage from '@react-native-async-storage/async-storage';

import { getCategoryLabel } from '../constants/categories';
import type { PrayerEntry, UserPreferences } from '../types/prayer';
import { formatDisplayDate } from '../utils/dates';

/**
 * Local-only persistence layer using AsyncStorage.
 * All prayers, testimony notes, and preferences stay exclusively on-device.
 */
export const STORAGE_KEYS = {
  entries: '@prayer_jar/entries_v1',
  preferences: '@prayer_jar/preferences_v1',
} as const;

export const DEFAULT_PREFERENCES: UserPreferences = {
  themeMode: 'light',
  preferredTranslation: 'WEB',
  reminderEnabled: false,
  reminderHour: 8,
  reminderMinute: 0,
};

export async function loadPrayerEntries(): Promise<PrayerEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.entries);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PrayerEntry[]) : [];
  } catch {
    return [];
  }
}

export async function savePrayerEntries(entries: PrayerEntry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
}

export async function loadUserPreferences(): Promise<UserPreferences> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const hour =
      typeof parsed.reminderHour === 'number' &&
      parsed.reminderHour >= 0 &&
      parsed.reminderHour <= 23
        ? Math.floor(parsed.reminderHour)
        : DEFAULT_PREFERENCES.reminderHour;
    const minute =
      typeof parsed.reminderMinute === 'number' &&
      parsed.reminderMinute >= 0 &&
      parsed.reminderMinute <= 59
        ? Math.floor(parsed.reminderMinute)
        : DEFAULT_PREFERENCES.reminderMinute;

    return {
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      preferredTranslation: parsed.preferredTranslation === 'KJV' ? 'KJV' : 'WEB',
      reminderEnabled: Boolean(parsed.reminderEnabled),
      reminderHour: hour,
      reminderMinute: minute,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function saveUserPreferences(prefs: UserPreferences): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(prefs));
}

/**
 * Builds a calm, human-readable plain-text backup of all local prayers.
 */
export function formatPrayersBackupText(entries: PrayerEntry[]): string {
  const active = entries
    .filter((entry) => !entry.answeredAt)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const answered = entries
    .filter((entry) => Boolean(entry.answeredAt))
    .sort((a, b) => (b.answeredAt ?? '').localeCompare(a.answeredAt ?? ''));

  const lines: string[] = [
    'THE PRAYER JAR — LOCAL BACKUP',
    `Exported: ${formatDisplayDate(new Date().toISOString(), true)}`,
    `Active prayers: ${active.length} | Answered prayers: ${answered.length}`,
    '',
    '========================================',
    'ACTIVE PRAYERS (MY JAR)',
    '========================================',
  ];

  if (active.length === 0) {
    lines.push('(No active prayers yet.)');
  } else {
    active.forEach((entry, index) => {
      lines.push('');
      lines.push(
        `${index + 1}. [${getCategoryLabel(entry.category)}] Added ${formatDisplayDate(entry.createdAt)}`
      );
      if (entry.reference) {
        lines.push(`   Scripture: ${entry.reference}`);
      }
      lines.push(`   ${entry.text.trim()}`);
    });
  }

  lines.push('');
  lines.push('========================================');
  lines.push('ANSWERED PRAYERS (PRAISE WALL)');
  lines.push('========================================');

  if (answered.length === 0) {
    lines.push('(No answered prayers recorded yet.)');
  } else {
    answered.forEach((entry, index) => {
      lines.push('');
      lines.push(
        `${index + 1}. [${getCategoryLabel(entry.category)}] Answered ${formatDisplayDate(
          entry.answeredAt ?? entry.updatedAt
        )} (Added ${formatDisplayDate(entry.createdAt)})`
      );
      if (entry.reference) {
        lines.push(`   Scripture: ${entry.reference}`);
      }
      lines.push(`   Prayer: ${entry.text.trim()}`);
      if (entry.answerNote && entry.answerNote.trim().length > 0) {
        lines.push(`   Testimony: ${entry.answerNote.trim()}`);
      }
    });
  }

  lines.push('');
  lines.push('---');
  lines.push('Stored privately on your device by The Prayer Jar.');
  return lines.join('\n');
}
