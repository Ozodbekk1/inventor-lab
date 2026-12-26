import { Platform } from 'react-native';

/**
 * Unified Inventor Lab color system (inspired by modern pro CAD / Linear dark UI).
 * Single source of truth for contrast, surfaces, borders, and semantic accents.
 */
export const THEME = {
  // Core neutral slate surfaces (clear elevation hierarchy)
  bg: '#0B0F17',
  bgAccent: '#111827',
  surface: '#131A26',
  surfaceElevated: '#1C2536',
  surfaceGlass: 'rgba(15, 22, 34, 0.92)',

  // Subtle architectural borders
  border: 'rgba(226, 232, 240, 0.10)',
  borderStrong: 'rgba(226, 232, 240, 0.20)',

  // High-contrast typography tokens
  text: '#F8FAFC',
  textMuted: '#B4C2D1',
  textDim: '#7E90A6',

  // Refined semantic accents (harmonized luminance, never muddy or neon-harsh)
  primary: '#38BDF8',
  primarySoft: 'rgba(56, 189, 248, 0.14)',
  primaryDark: '#0284C7',
  onPrimary: '#06131F',

  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',

  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.16)',

  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',

  purple: '#A78BFA',
  purpleSoft: 'rgba(167, 139, 250, 0.16)',

  monoFont: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  }),
} as const;
