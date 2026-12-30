import { StyleSheet, Text, View } from "react-native";

import {
  FontFamily,
  FontSize,
  LineHeight,
  Radius,
  Spacing,
  type ColorTokens,
} from "@/constants/theme";

type BadgeTone = "fork" | "private" | "public" | "neutral";

interface BadgeProps {
  label: string;
  tone: BadgeTone;
  colors: ColorTokens;
}

function toneColors(tone: BadgeTone, colors: ColorTokens) {
  switch (tone) {
    case "fork":
      return {
        backgroundColor: colors.badgeForkBg,
        borderColor: colors.accentMuted,
        color: colors.badgeForkText,
      };
    case "private":
      return {
        backgroundColor: colors.badgePrivateBg,
        borderColor: colors.border,
        color: colors.badgePrivateText,
      };
    case "public":
      return {
        backgroundColor: colors.badgePublicBg,
        borderColor: colors.successSubtle,
        color: colors.badgePublicText,
      };
    default:
      return {
        backgroundColor: colors.surfaceSecondary,
        borderColor: colors.border,
        color: colors.textSecondary,
      };
  }
}

export function Badge({ label, tone, colors }: BadgeProps) {
  const palette = toneColors(tone, colors);

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor },
      ]}
    >
      <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.caption,
    lineHeight: LineHeight.caption,
  },
});
