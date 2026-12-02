import { DefaultTheme, type Theme } from '@react-navigation/native';

const cssVar = (name: string) => `var(--theme-${name})`;

export const colors = {
  bg: cssVar('bg'),
  surface: cssVar('surface'),
  border: cssVar('border'),
  text: cssVar('text'),
  muted: cssVar('muted'),
  primary: cssVar('primary'),
  primaryHover: cssVar('primary-hover'),
  primarySoft: cssVar('primary-soft'),
  present: cssVar('present'),
  absent: cssVar('absent'),
  absentSoft: cssVar('absent-soft'),
  warn: cssVar('warn'),
  warnInk: cssVar('warn-ink'),
  warnSoft: cssVar('warn-soft'),
  warnBorder: cssVar('warn-border'),
  info: cssVar('info'),
  infoSoft: cssVar('info-soft'),
  track: cssVar('track'),
  white: cssVar('white'),
  scrim: cssVar('scrim'),
  roleAdmin: cssVar('role-admin'),
  roleTeacher: cssVar('role-teacher'),
  roleStudent: cssVar('role-student'),
  sidebarBg: cssVar('sidebar-bg'),
  sidebarBorder: cssVar('sidebar-border'),
  sidebarText: cssVar('sidebar-text'),
  sidebarMuted: cssVar('sidebar-muted'),
  sidebarActiveText: cssVar('sidebar-btn-active-text'),
  btnPrimaryText: cssVar('btn-primary-text'),
  btnSecondaryText: cssVar('btn-secondary-text'),
  btnQuietText: cssVar('btn-quiet-text'),
  btnDangerText: cssVar('btn-danger-text'),
  fontMain: cssVar('font-main'),
  fontMuted: cssVar('font-muted'),
  fontAccent: cssVar('font-accent'),
} as const;

export type ColorToken = keyof typeof colors;

export const typeScale = {
  caption: { fontSize: 12, lineHeight: 16 },
  small: { fontSize: 13, lineHeight: 18 },
  body: { fontSize: 15, lineHeight: 22 },
  section: { fontSize: 17, lineHeight: 24 },
  titlePhone: { fontSize: 20, lineHeight: 26 },
  title: { fontSize: 26, lineHeight: 32 },
  code: { fontSize: 40, lineHeight: 48 },
} as const;

export const fonts = {
  regular: 'PublicSans_400Regular',
  medium: 'PublicSans_500Medium',
  semibold: 'PublicSans_600SemiBold',
  bold: 'PublicSans_700Bold',
} as const;

export type FontWeightName = keyof typeof fonts;

export const fallbackWeights: Record<FontWeightName, '400' | '500' | '600' | '700'> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const radius = { control: 8, card: 10, cardPhone: 12, pill: 999 } as const;

export const MIN_TOUCH = 44;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 } as const;

export const MIN_TARGET = 44;

export const DESKTOP_BREAKPOINT = 768;

export const WIDE_BREAKPOINT = 1100;

export const PAGE_MAX_WIDTH = 1200;

export const NAV_THEME: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    border: colors.border,
    card: colors.surface,
    notification: colors.absent,
    primary: colors.primary,
    text: colors.text,
  },
};
