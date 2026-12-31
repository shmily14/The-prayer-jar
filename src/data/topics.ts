import topicsJson from '../../assets/topics.json';
import type { PrayerTopic, TopicScripture, TopicsDataset } from '../types/prayer';

const dataset = topicsJson as TopicsDataset;

export const TOPICS_META = dataset.meta;
export const PRAYER_TOPICS: readonly PrayerTopic[] = dataset.topics;

export function getTopicById(id: string): PrayerTopic | undefined {
  return PRAYER_TOPICS.find((topic) => topic.id === id);
}

/** Returns a rotating verse for the day based on topic + date */
export function getDailyScripture(topic: PrayerTopic): TopicScripture {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const index = dayIndex % topic.scriptures.length;
  return topic.scriptures[index];
}
