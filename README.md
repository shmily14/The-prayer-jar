# The Prayer Jar

An offline-first mobile app built with React Native, Expo (SDK 58), and TypeScript.
No ads, no accounts, and no cloud backend — all prayers, testimony notes, and preferences stay locally on the device.

## Project Structure

```text
the-prayer-jar/
├── app.json                       # Expo config (#FAF6F0 splash/bg, portrait, offlineOnly)
├── package.json                   # Expo SDK 58, React 19.3, RN 0.88, AsyncStorage, React Navigation
├── tsconfig.json                  # Strict TS config with JSON module resolution
├── index.ts                       # Expo root component entry point
├── App.tsx                        # Loads offline Lora fonts, hydrates AsyncStorage, mounts tabs
├── assets/
│   ├── topics.json                # 8 starter prayer topics (WEB British Edition & KJV)
│   ├── fonts/                     # Bundled offline Lora TTF files + SIL OFL license
│   └── images/                    # Reserved for app icon / splash / artwork
└── src/
    ├── constants/
    │   ├── theme.ts               # Warm Parchment & Evening Dark palettes, Lora tokens
    │   └── categories.ts          # Prayer category tags & topic defaults
    ├── types/
    │   └── prayer.ts              # Core TypeScript interfaces & navigation types
    ├── utils/
    │   └── dates.ts               # Offline-safe date formatting & validation helpers
    ├── data/
    │   └── topics.ts              # Typed offline loader for assets/topics.json
    ├── storage/
    │   └── index.ts               # AsyncStorage persistence + plain-text backup formatter
    ├── context/
    │   └── PrayerContext.tsx      # Local state, CRUD actions, theme & translation preferences
    ├── navigation/
    │   └── AppNavigator.tsx       # 4 bottom navigation tabs
    ├── components/
    │   ├── ScreenHeader.tsx
    │   ├── CategoryPill.tsx
    │   ├── EmptyState.tsx
    │   ├── PrayerFormModal.tsx
    │   ├── MarkAnsweredModal.tsx
    │   └── TopicDetailModal.tsx
    └── screens/
        ├── MyJarScreen.tsx        # Active prayers (add, edit, delete, filter, mark answered)
        ├── AnsweredScreen.tsx     # Praise Wall timeline grouped by month with testimony notes
        ├── TopicsScreen.tsx       # 2-column topic grid opening verse + prayer + Save to My Jar
        └── SettingsScreen.tsx     # Theme toggle, default translation, plain-text backup export
```

## Starter Topics (`assets/topics.json`)

8 public-domain topics pairing **World English Bible (British Edition)** (`"the LORD"`) and **King James Version (KJV)** verses with a 3-sentence prayer:
1. Anxious or Overwhelmed (`Philippians 4:6-7`)
2. Grateful & Thankful (`1 Thessalonians 5:16-18`)
3. Need Wisdom (`James 1:5`)
4. Lonely or Discouraged (`Isaiah 41:10`)
5. Grief & Comfort (`Psalm 34:18`)
6. Peace for Sleep (`Psalm 4:8`)
7. Strength & Courage (`Joshua 1:9`)
8. Praying for Family (`Numbers 6:24-26`)

## Running Locally

```bash
cd the-prayer-jar
npm install
npx expo start
```
