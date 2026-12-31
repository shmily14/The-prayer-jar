import type { PrayerCategory } from '../types/prayer';

export const PRAYER_CATEGORIES: readonly PrayerCategory[] = [
  { id: 'family', label: 'Family', tone: 'gold' },
  { id: 'peace', label: 'Peace', tone: 'sage' },
  { id: 'wisdom', label: 'Wisdom', tone: 'sage' },
  { id: 'gratitude', label: 'Gratitude', tone: 'gold' },
  { id: 'comfort', label: 'Comfort', tone: 'gold' },
  { id: 'strength', label: 'Strength', tone: 'gold' },
  { id: 'guidance', label: 'Guidance', tone: 'sage' },
  { id: 'personal', label: 'Personal', tone: 'sage' },
] as const;

/**
 * Maps starter topic IDs to their natural default category tag when saving to My Jar.
 */
export const TOPIC_DEFAULT_CATEGORY: Record<string, string> = {
  'anxious-or-overwhelmed': 'peace',
  'grateful-and-thankful': 'gratitude',
  'need-wisdom': 'wisdom',
  'lonely-or-discouraged': 'comfort',
  'grief-and-comfort': 'comfort',
  'peace-for-sleep': 'peace',
  'strength-and-courage': 'strength',
  'praying-for-family': 'family',
};

export function getCategoryLabel(categoryId: string): string {
  return PRAYER_CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function getCategoryTone(categoryId: string): 'sage' | 'gold' {
  return PRAYER_CATEGORIES.find((c) => c.id === categoryId)?.tone ?? 'sage';
}
