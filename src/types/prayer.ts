import type { ThemeMode } from '../constants/theme';

/**
 * Public-domain Bible translations bundled offline in assets/topics.json.
 */
export type BibleTranslation = 'WEB' | 'KJV';

export interface TranslationMeta {
  name: string;
  publicDomain: boolean;
}

export interface TopicScripture {
  reference: string;
  verses: Record<BibleTranslation, string>;
}

export interface PrayerTopic {
  id: string;
  title: string;
  subtitle: string;
  accentColor: string;
  prayer: string;
  scriptures: TopicScripture[];
}

export interface TopicsDataset {
  schemaVersion: number;
  meta: {
    title: string;
    translations: Record<BibleTranslation, TranslationMeta>;
  };
  topics: PrayerTopic[];
}

export interface PrayerCategory {
  id: string;
  label: string;
  tone: 'sage' | 'gold';
}

/**
 * Local-only personal prayer entry stored on the user's device via AsyncStorage.
 */
export interface PrayerEntry {
  id: string;
  topicId?: string;
  reference?: string;
  text: string;
  category: string;
  createdAt: string; // ISO-8601 timestamp
  updatedAt: string; // ISO-8601 timestamp
  answeredAt?: string | null; // YYYY-MM-DD local date when answered
  answerNote?: string | null; // Optional testimony note
}

/**
 * Local-only user preferences stored on the user's device via AsyncStorage.
 */
export interface UserPreferences {
  themeMode: ThemeMode;
  preferredTranslation: BibleTranslation;
  reminderEnabled: boolean;
  reminderHour: number; // 0-23 local time
  reminderMinute: number; // 0-59 local time
}

export type RootTabParamList = {
  MyJar: undefined;
  Answered: undefined;
  Topics: undefined;
  Settings: undefined;
};
