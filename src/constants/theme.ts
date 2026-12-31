import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  highlight: string;
  highlightLight: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  danger: string;
  dangerLight: string;
  tabBar: string;
  overlay: string;
  white: string;
}

/**
 * Warm Parchment (Light) palette — requested default aesthetic.
 */
export const lightColors: ThemeColors = {
  background: '#FAF6F0', // Cream / parchment
  surface: '#FFFDF9', // Elevated card / folded paper note
  surfaceMuted: '#F2ECE1', // Subtle recessed surface
  accent: '#6B8E78', // Soft sage green
  accentLight: '#E7EFEA', // Soft sage wash
  accentDark: '#4F6E5A', // Pressed / high-contrast sage
  highlight: '#C4A46B', // Muted gold
  highlightLight: '#F4EDE0', // Warm gold tint
  textPrimary: '#2F332E', // Warm deep charcoal-olive
  textSecondary: '#666B63', // Muted warm slate
  textTertiary: '#8D9189', // Subtle metadata / captions
  border: '#E5DDD0', // Warm hairline divider
  danger: '#A65446', // Muted terracotta-red (calm, not harsh)
  dangerLight: '#F6E8E5',
  tabBar: '#FBF8F3',
  overlay: 'rgba(34, 38, 33, 0.42)',
  white: '#FFFFFF',
};

/**
 * Evening Dark Mode palette — warm candlelit charcoal-olive with calm sage & soft gold.
 */
export const darkColors: ThemeColors = {
  background: '#191D1A', // Deep calm charcoal-olive
  surface: '#232824', // Soft elevated slate-olive card
  surfaceMuted: '#2B312C', // Recessed input / pill surface
  accent: '#86AA93', // Luminous soft sage
  accentLight: '#28362D', // Deep sage wash
  accentDark: '#6B8E78', // Grounded sage
  highlight: '#D3B57E', // Soft warm gold
  highlightLight: '#342E22', // Deep warm gold tint
  textPrimary: '#F2ECE1', // Warm cream text
  textSecondary: '#B5B2A7', // Soft stone
  textTertiary: '#85867E', // Subtle metadata
  border: '#343B35', // Soft hairline divider
  danger: '#D47F70', // Soft muted rose-terracotta
  dangerLight: '#3B2825',
  tabBar: '#1E231F',
  overlay: 'rgba(8, 10, 9, 0.65)',
  white: '#FFFFFF',
};

export function getThemeColors(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? darkColors : lightColors;
}

/**
 * Backwards-compatible default export referencing Warm Parchment.
 */
export const colors = lightColors;

/**
 * Bundled offline Lora font family keys (loaded via expo-font from assets/fonts/).
 */
export const fontFamilies = {
  serifRegular: 'Lora-Regular',
  serifItalic: 'Lora-Italic',
  serifMedium: 'Lora-Medium',
  serifSemiBold: 'Lora-SemiBold',
  serifBold: 'Lora-Bold',
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
} as const;

export const typography = {
  serifFamily: fontFamilies.serifRegular,
  serifItalicFamily: fontFamilies.serifItalic,
  serifMediumFamily: fontFamilies.serifMedium,
  serifSemiBoldFamily: fontFamilies.serifSemiBold,
  serifBoldFamily: fontFamilies.serifBold,
  sansFamily: fontFamilies.sans,
  sizes: {
    display: 28,
    title: 24,
    heading: 18,
    verse: 19,
    body: 15,
    caption: 13,
    label: 11,
  },
  lineHeights: {
    verse: 31,
    body: 23,
    heading: 26,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;
