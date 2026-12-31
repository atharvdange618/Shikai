import { Octicons } from "@expo/vector-icons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { useMemo } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  FontFamily,
  FontSize,
  IconSize,
  Layout,
  Radius,
  Spacing,
  useTheme,
  type ColorTokens,
} from "@/constants/theme";

const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

const FEATURES = [
  "Read-only browsing for repos, files, branches, and commit history",
  "Contribution graphs and streaks",
  "Issue and PR detail, with diffs, checks, reviews, and commits",
  "Following feed and optional GitHub notifications",
  "Global search across repos, users, issues, and topics",
  "Five themes for the app and contribution widget",
];

const CREDITS = [
  { name: "Expo", url: "https://expo.dev", desc: "React Native toolchain" },
  {
    name: "FlashList",
    url: "https://shopify.github.io/flash-list/",
    desc: "High-performance virtualized lists",
  },
  {
    name: "React Query",
    url: "https://tanstack.com/query",
    desc: "Server state management",
  },
  {
    name: "Zustand",
    url: "https://zustand-demo.pmnd.rs",
    desc: "Lightweight state management",
  },
  {
    name: "Reanimated",
    url: "https://docs.swmansion.com/react-native-reanimated/",
    desc: "Fluid animations",
  },
];

export default function AboutScreen() {
  const { colors, isDark } = useTheme();

  const s = useMemo(() => buildStyles(colors), [colors]);

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={s.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.heroSection}>
        <View style={s.logoMark}>
          <Image
            source={
              isDark
                ? (require("@/assets/images/splash-icon-dark.png") as number)
                : (require("@/assets/images/splash-icon.png") as number)
            }
            style={s.logoImage}
            contentFit="contain"
            transition={200}
          />
        </View>
        <Text style={s.appName}>Shikai</Text>
        <Text style={s.tagline}>Your GitHub dashboard, at a glance.</Text>
        <View style={s.versionBadge}>
          <Text style={s.versionText}>v{APP_VERSION}</Text>
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Features</Text>
        {FEATURES.map((feature) => (
          <View key={feature} style={s.featureRow}>
            <View style={s.featureDot} />
            <Text style={s.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>About</Text>
        <Text style={s.bodyText}>
          Shikai caches GitHub data on your device so you can keep browsing offline.
        </Text>
        <View style={s.divider} />
        <Link href="https://shikaihq.atharvdange.com/privacy/" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Privacy Policy"
            accessibilityHint="Opens in your browser"
            android_ripple={{ color: colors.accentSubtle }}
            style={s.linkRow}
          >
            <View style={s.privacyCopy}>
              <Text style={s.privacyTitle}>Privacy Policy</Text>
              <Text style={s.privacyDescription}>How Shikai handles your data</Text>
            </View>
            <Octicons name="link-external" size={IconSize.sm} color={colors.textMuted} />
          </Pressable>
        </Link>
        <Link href="https://shikaihq.atharvdange.com/terms/" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Terms of Service"
            accessibilityHint="Opens in your browser"
            android_ripple={{ color: colors.accentSubtle }}
            style={s.linkRow}
          >
            <View style={s.privacyCopy}>
              <Text style={s.privacyTitle}>Terms of Service</Text>
              <Text style={s.privacyDescription}>The rules for using Shikai</Text>
            </View>
            <Octicons name="link-external" size={IconSize.sm} color={colors.textMuted} />
          </Pressable>
        </Link>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Developer</Text>
        <View style={s.devBlock}>
          <Image
            source={{ uri: "https://github.com/atharvdange618.png" }}
            style={s.devAvatar}
            contentFit="cover"
            transition={200}
          />
          <View style={s.devInfo}>
            <Text style={s.devName}>Atharv Dange</Text>
            <Text style={s.devHandle}>@atharvdangedev</Text>
          </View>
        </View>
        <View style={s.divider} />
        <Pressable
          style={({ pressed }) => [s.linkRow, pressed && { opacity: 0.7 }]}
          onPress={() => Linking.openURL("https://atharvdange.com")}
        >
          <Octicons name="globe" size={IconSize.sm} color={colors.accent} />
          <Text style={s.linkText}>atharvdange.com</Text>
          <Octicons name="link-external" size={12} color={colors.textMuted} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [s.linkRow, pressed && { opacity: 0.7 }]}
          onPress={() => Linking.openURL("https://github.com/atharvdange618")}
        >
          <Octicons name="mark-github" size={IconSize.sm} color={colors.accent} />
          <Text style={s.linkText}>atharvdange618</Text>
          <Octicons name="link-external" size={12} color={colors.textMuted} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [s.linkRow, pressed && { opacity: 0.7 }]}
          onPress={() => Linking.openURL("https://x.com/atharvdangedev")}
        >
          <FontAwesome6 name="x-twitter" size={IconSize.sm} color={colors.accent} />
          <Text style={s.linkText}>@atharvdangedev</Text>
          <Octicons name="link-external" size={12} color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Open Source</Text>
        <Text style={s.bodyText}>Browse the source code or open an issue on GitHub.</Text>
        <Pressable
          style={({ pressed }) => [s.openSourceButton, pressed && { opacity: 0.7 }]}
          onPress={() => Linking.openURL("https://github.com/atharvdange618/Shikai")}
        >
          <Octicons name="mark-github" size={IconSize.sm} color={colors.textPrimary} />
          <Text style={s.openSourceButtonText}>View on GitHub</Text>
          <Octicons name="link-external" size={12} color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Credits</Text>
        <Text style={[s.bodyText, { marginBottom: Spacing.xs }]}>
          Built with these amazing open source libraries:
        </Text>
        {CREDITS.map((lib, i) => (
          <Pressable
            key={i}
            style={({ pressed }) => [s.linkRow, pressed && { opacity: 0.7 }]}
            onPress={() => Linking.openURL(lib.url)}
          >
            <Text style={s.creditName}>{lib.name}</Text>
            <Text style={s.creditDesc}>{lib.desc}</Text>
            <Octicons name="link-external" size={12} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <View style={s.footer}>
        <Text style={s.footerText}>Built with care for the developer community</Text>
      </View>
    </ScrollView>
  );
}

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.xxl,
      gap: Spacing.lg,
      maxWidth: 680,
      width: "100%",
      alignSelf: "center",
    },

    heroSection: {
      alignItems: "center",
      gap: Spacing.md,
      paddingVertical: Spacing.xl,
    },

    logoMark: {
      width: 96,
      height: 96,
      borderRadius: 24,
      backgroundColor: colors.accentSubtle,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },

    logoImage: {
      width: 120,
      height: 120,
    },

    appName: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.display,
      color: colors.textPrimary,
    },

    tagline: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.body,
      color: colors.textSecondary,
      textAlign: "center",
    },

    versionBadge: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
    },

    versionText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.caption,
      color: colors.textMuted,
    },

    card: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },

    cardTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.title,
      color: colors.textPrimary,
      marginBottom: Spacing.xs,
    },

    bodyText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.body,
      color: colors.textSecondary,
      lineHeight: FontSize.body * 1.6,
    },

    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: Spacing.xs,
    },

    featureRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      paddingVertical: Spacing.xs,
    },

    featureDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },

    featureText: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: FontSize.body,
      color: colors.textSecondary,
    },

    devBlock: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },

    devAvatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: 2,
      borderColor: colors.border,
    },

    devInfo: {
      flex: 1,
      gap: Spacing.xs,
    },

    devName: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.title,
      color: colors.textPrimary,
    },

    devHandle: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textSecondary,
    },

    linkRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      paddingVertical: Spacing.xs,
      minHeight: 48,
    },

    privacyCopy: {
      flex: 1,
      gap: Spacing.xs,
    },

    privacyTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.body,
      color: colors.accent,
    },

    privacyDescription: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textSecondary,
    },

    linkText: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: FontSize.body,
      color: colors.accent,
    },

    openSourceButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.md,
      padding: Spacing.md,
      marginTop: Spacing.xs,
    },

    openSourceButtonText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.body,
      color: colors.textPrimary,
    },

    creditName: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.body,
      color: colors.accent,
      minWidth: 120,
    },

    creditDesc: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textMuted,
    },

    footer: {
      alignItems: "center",
      paddingTop: Spacing.md,
      paddingBottom: Spacing.lg,
    },

    footerText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.caption,
      color: colors.textMuted,
    },
  });
}
