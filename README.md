# The Prayer Jar

An offline-first mobile app built with React Native, Expo (SDK 58), and TypeScript.
No ads, no accounts, and no cloud backend — all prayers, testimony notes, reminders, and preferences stay locally on the device.

## Features

- **My Jar**: Active prayer requests stored locally via AsyncStorage — add, edit, delete, tag by category, search by keyword/tag/Scripture, and **Mark as Answered** with date + optional testimony note.
- **Answered (Praise Wall)**: Chronological timeline grouped by month/year with muted-gold markers, answered dates, highlighted testimony notes, keyword search, and category tag filtering.
- **Topics**: 2-column grid of 8 starter prayer topics (`assets/topics.json`) pairing **World English Bible (British Edition)** (`"the LORD"`) and **KJV** verses with a 3-sentence prayer and **Save to My Jar**.
- **Settings**: Toggle between **Warm Parchment** (`#FAF6F0`, `#6B8E78`, `#C4A46B`) and **Evening Dark Mode**, choose default Bible translation (`WEB` / `KJV`), enable an optional **local Daily Prayer Reminder** at any chosen time of day (no server required), and export all prayers as a plain-text backup.
- **Offline Typography & Artwork**: Bundled **Lora** serif font (`assets/fonts/`) and custom minimalist mason jar/heart app icon, adaptive icon, and splash assets (`assets/images/`).

## Project Structure

```text
the-prayer-jar/
├── app.json                       # Expo config, icons, splash, notifications, Android Play permissions
├── package.json                   # Expo SDK 58, React 19.3, RN 0.88, AsyncStorage, Notifications
├── tsconfig.json                  # Strict TS config with JSON module resolution
├── index.ts                       # Expo root component entry point
├── App.tsx                        # Loads offline Lora fonts, hydrates AsyncStorage, mounts tabs
├── assets/
│   ├── topics.json                # 8 starter prayer topics (WEB British Edition & KJV)
│   ├── fonts/                     # Bundled offline Lora TTF files + SIL OFL license
│   └── images/                    # icon.png, adaptive-icon.png, splash-icon.png (1024x1024)
└── src/
    ├── constants/
    │   ├── theme.ts               # Warm Parchment & Evening Dark palettes, Lora tokens
    │   └── categories.ts          # Prayer category tags & topic defaults
    ├── types/
    │   └── prayer.ts              # Core TypeScript interfaces & navigation types
    ├── utils/
    │   ├── dates.ts               # Offline-safe date formatting & validation helpers
    │   └── notifications.ts       # Local-only daily prayer reminder scheduler
    ├── data/
    │   └── topics.ts              # Typed offline loader for assets/topics.json
    ├── storage/
    │   └── index.ts               # AsyncStorage persistence + plain-text backup formatter
    ├── context/
    │   └── PrayerContext.tsx      # Local state, CRUD actions, theme, translation & reminders
    ├── navigation/
    │   └── AppNavigator.tsx       # 4 bottom navigation tabs
    ├── components/
    │   ├── ScreenHeader.tsx
    │   ├── SearchBar.tsx
    │   ├── CategoryPill.tsx
    │   ├── EmptyState.tsx
    │   ├── PrayerFormModal.tsx
    │   ├── MarkAnsweredModal.tsx
    │   └── TopicDetailModal.tsx
    └── screens/
        ├── MyJarScreen.tsx
        ├── AnsweredScreen.tsx
        ├── TopicsScreen.tsx
        └── SettingsScreen.tsx
```

## Running & Building

```bash
cd the-prayer-jar
npm install
npx expo start          # Local development
npx tsc --noEmit        # TypeScript check
```

Android configuration is prepared in `app.json` (`com.theprayerjar.app`, `versionCode: 1`, minimal permissions `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED`, with unused permissions explicitly blocked) for future **Expo EAS** builds targeting Google Play.
