export const FontFamily = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semiBold: "Inter_600SemiBold",
  bold: "Inter_700Bold",

  mono: "JetBrainsMono_400Regular",
  monoMedium: "JetBrainsMono_500Medium",
} as const;

export const FontSize = {
  display: 30,
  heading: 22,
  title: 17,
  body: 15,
  label: 13,
  caption: 11,
} as const;

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
  display: 36,
  heading: 28,
  title: 22,
  body: 22,
  label: 18,
  caption: 16,
} as const;

export const TextStyles = {
  display: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.display,
    lineHeight: LineHeight.display,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.heading,
    lineHeight: LineHeight.heading,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.title,
    lineHeight: LineHeight.title,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
  },
  bodyMedium: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.label,
    lineHeight: LineHeight.label,
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.caption,
    lineHeight: LineHeight.caption,
  },
  mono: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.label,
    lineHeight: LineHeight.label,
  },
  monoCaption: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.caption,
    lineHeight: LineHeight.caption,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  "3xl": 48,
  "4xl": 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const BorderWidth = {
  thin: 0.5,
  normal: 1,
  thick: 1.5,
} as const;

const Palette = {
  gray800: "#1A2332",
} as const;

export const Shadows = {
  light: {
    sm: {
      shadowColor: Palette.gray800,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
      elevation: 1,
    },
    md: {
      shadowColor: Palette.gray800,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    lg: {
      shadowColor: Palette.gray800,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 6,
    },
  },
} as const;

export const ZIndex = {
  modal: 30,
  tooltip: 50,
} as const;

export const IconSize = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 24,
  xxl: 32,
} as const;

export const AvatarSize = {
  xs: 24,
  sm: 32,
  md: 48,
  lg: 72,
  xl: 96,
} as const;

export const Control = {
  height: 44,
  compact: 32,
  hit: 44,
} as const;

export const Interaction = {
  pressedOpacity: 0.72,
} as const;

export const Layout = {
  screenPadding: Spacing.lg,

  tabBarHeight: 64,

  repoCardHeight: 148,

  commitItemHeight: 72,

  heatmapCellSize: 11,
  heatmapCellGap: 2,

  readmeMaxWidth: 680,
} as const;

export type { ColorTokens, Theme, ThemeName } from "@/constants/themes";
export { useTheme } from "@/contexts/ThemeContext";
