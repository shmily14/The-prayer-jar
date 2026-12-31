import topicsJson from '../../assets/topics.json';
import type { PrayerTopic, TopicsDataset } from '../types/prayer';

const dataset = topicsJson as TopicsDataset;

export const TOPICS_META = dataset.meta;
export const PRAYER_TOPICS: readonly PrayerTopic[] = dataset.topics;

export function getTopicById(id: string): PrayerTopic | undefined {
  return PRAYER_TOPICS.find((topic) => topic.id === id);
}
