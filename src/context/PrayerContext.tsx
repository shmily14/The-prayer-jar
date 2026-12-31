import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  getThemeColors,
  type ThemeColors,
  type ThemeMode,
} from '../constants/theme';
import {
  DEFAULT_PREFERENCES,
  loadPrayerEntries,
  loadUserPreferences,
  savePrayerEntries,
  saveUserPreferences,
} from '../storage';
import {
  cancelDailyPrayerReminder,
  scheduleDailyPrayerReminder,
} from '../utils/notifications';
import type {
  BibleTranslation,
  PrayerEntry,
  UserPreferences,
} from '../types/prayer';

interface AddPrayerInput {
  text: string;
  category: string;
  topicId?: string;
  reference?: string;
}

interface UpdatePrayerInput {
  id: string;
  text: string;
  category: string;
}

interface MarkAnsweredInput {
  id: string;
  answeredAt: string; // YYYY-MM-DD
  answerNote?: string;
}

interface PrayerContextValue {
  hydrated: boolean;
  entries: PrayerEntry[];
  activePrayers: PrayerEntry[];
  answeredPrayers: PrayerEntry[];
  preferences: UserPreferences;
  theme: ThemeColors;
  isDark: boolean;
  addPrayer: (input: AddPrayerInput) => PrayerEntry;
  updatePrayer: (input: UpdatePrayerInput) => void;
  deletePrayer: (id: string) => void;
  markAsAnswered: (input: MarkAnsweredInput) => void;
  updateTestimony: (id: string, answeredAt: string, answerNote?: string) => void;
  restoreToJar: (id: string) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setPreferredTranslation: (translation: BibleTranslation) => void;
  setReminderEnabled: (enabled: boolean) => Promise<boolean>;
  setReminderTime: (hour: number, minute: number) => Promise<boolean>;
}

const PrayerContext = createContext<PrayerContextValue | undefined>(undefined);

function createId(): string {
  return `prayer_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function PrayerProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [entries, setEntries] = useState<PrayerEntry[]>([]);
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [storedEntries, storedPrefs] = await Promise.all([
        loadPrayerEntries(),
        loadUserPreferences(),
      ]);
      if (!mounted) return;
      setEntries(storedEntries);
      setPreferences(storedPrefs);
      setHydrated(true);
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const persistEntries = useCallback((next: PrayerEntry[]) => {
    setEntries(next);
    void savePrayerEntries(next);
  }, []);

  const persistPreferences = useCallback((next: UserPreferences) => {
    setPreferences(next);
    void saveUserPreferences(next);
  }, []);

  const addPrayer = useCallback(
    (input: AddPrayerInput): PrayerEntry => {
      const now = new Date().toISOString();
      const entry: PrayerEntry = {
        id: createId(),
        text: input.text.trim(),
        category: input.category,
        topicId: input.topicId,
        reference: input.reference,
        createdAt: now,
        updatedAt: now,
        answeredAt: null,
        answerNote: null,
      };
      persistEntries([entry, ...entries]);
      return entry;
    },
    [entries, persistEntries]
  );

  const updatePrayer = useCallback(
    (input: UpdatePrayerInput) => {
      const now = new Date().toISOString();
      const next = entries.map((entry) =>
        entry.id === input.id
          ? {
              ...entry,
              text: input.text.trim(),
              category: input.category,
              updatedAt: now,
            }
          : entry
      );
      persistEntries(next);
    },
    [entries, persistEntries]
  );

  const deletePrayer = useCallback(
    (id: string) => {
      persistEntries(entries.filter((entry) => entry.id !== id));
    },
    [entries, persistEntries]
  );

  const markAsAnswered = useCallback(
    (input: MarkAnsweredInput) => {
      const now = new Date().toISOString();
      const trimmedNote = input.answerNote?.trim();
      const next = entries.map((entry) =>
        entry.id === input.id
          ? {
              ...entry,
              answeredAt: input.answeredAt,
              answerNote: trimmedNote && trimmedNote.length > 0 ? trimmedNote : null,
              updatedAt: now,
            }
          : entry
      );
      persistEntries(next);
    },
    [entries, persistEntries]
  );

  const updateTestimony = useCallback(
    (id: string, answeredAt: string, answerNote?: string) => {
      const now = new Date().toISOString();
      const trimmedNote = answerNote?.trim();
      const next = entries.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              answeredAt,
              answerNote: trimmedNote && trimmedNote.length > 0 ? trimmedNote : null,
              updatedAt: now,
            }
          : entry
      );
      persistEntries(next);
    },
    [entries, persistEntries]
  );

  const restoreToJar = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      const next = entries.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              answeredAt: null,
              answerNote: null,
              updatedAt: now,
            }
          : entry
      );
      persistEntries(next);
    },
    [entries, persistEntries]
  );

  const setThemeMode = useCallback(
    (themeMode: ThemeMode) => {
      persistPreferences({ ...preferences, themeMode });
    },
    [preferences, persistPreferences]
  );

  const toggleThemeMode = useCallback(() => {
    const nextMode: ThemeMode =
      preferences.themeMode === 'light' ? 'dark' : 'light';
    persistPreferences({ ...preferences, themeMode: nextMode });
  }, [preferences, persistPreferences]);

  const setPreferredTranslation = useCallback(
    (preferredTranslation: BibleTranslation) => {
      persistPreferences({ ...preferences, preferredTranslation });
    },
    [preferences, persistPreferences]
  );

  const setReminderEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (!enabled) {
        await cancelDailyPrayerReminder();
        persistPreferences({ ...preferences, reminderEnabled: false });
        return true;
      }
      const scheduled = await scheduleDailyPrayerReminder(
        preferences.reminderHour,
        preferences.reminderMinute
      );
      if (!scheduled) {
        persistPreferences({ ...preferences, reminderEnabled: false });
        return false;
      }
      persistPreferences({ ...preferences, reminderEnabled: true });
      return true;
    },
    [preferences, persistPreferences]
  );

  const setReminderTime = useCallback(
    async (hour: number, minute: number): Promise<boolean> => {
      const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
      const safeMinute = ((Math.floor(minute) % 60) + 60) % 60;
      if (preferences.reminderEnabled) {
        const scheduled = await scheduleDailyPrayerReminder(
          safeHour,
          safeMinute
        );
        if (!scheduled) {
          persistPreferences({
            ...preferences,
            reminderEnabled: false,
            reminderHour: safeHour,
            reminderMinute: safeMinute,
          });
          return false;
        }
      }
      persistPreferences({
        ...preferences,
        reminderHour: safeHour,
        reminderMinute: safeMinute,
      });
      return true;
    },
    [preferences, persistPreferences]
  );

  const activePrayers = useMemo(
    () =>
      entries
        .filter((entry) => !entry.answeredAt)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [entries]
  );

  const answeredPrayers = useMemo(
    () =>
      entries
        .filter((entry) => Boolean(entry.answeredAt))
        .sort((a, b) => {
          const dateDiff = (b.answeredAt ?? '').localeCompare(a.answeredAt ?? '');
          return dateDiff !== 0
            ? dateDiff
            : b.updatedAt.localeCompare(a.updatedAt);
        }),
    [entries]
  );

  const theme = useMemo(
    () => getThemeColors(preferences.themeMode),
    [preferences.themeMode]
  );

  const value = useMemo<PrayerContextValue>(
    () => ({
      hydrated,
      entries,
      activePrayers,
      answeredPrayers,
      preferences,
      theme,
      isDark: preferences.themeMode === 'dark',
      addPrayer,
      updatePrayer,
      deletePrayer,
      markAsAnswered,
      updateTestimony,
      restoreToJar,
      setThemeMode,
      toggleThemeMode,
      setPreferredTranslation,
      setReminderEnabled,
      setReminderTime,
    }),
    [
      hydrated,
      entries,
      activePrayers,
      answeredPrayers,
      preferences,
      theme,
      addPrayer,
      updatePrayer,
      deletePrayer,
      markAsAnswered,
      updateTestimony,
      restoreToJar,
      setThemeMode,
      toggleThemeMode,
      setPreferredTranslation,
      setReminderEnabled,
      setReminderTime,
    ]
  );

  return (
    <PrayerContext.Provider value={value}>{children}</PrayerContext.Provider>
  );
}

export function usePrayer() {
  const ctx = useContext(PrayerContext);
  if (!ctx) {
    throw new Error('usePrayer must be used within a PrayerProvider');
  }
  return ctx;
}
