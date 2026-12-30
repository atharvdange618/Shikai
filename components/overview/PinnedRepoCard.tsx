import { Octicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";

import { Badge } from "@/components/shared/Badge";
import {
  type ColorTokens,
  FontFamily,
  FontSize,
  IconSize,
  Interaction,
  LineHeight,
  Radius,
  Spacing,
  useTheme,
} from "@/constants/theme";
import type { PinnedRepoNode } from "@/types/github-graphql.types";

import languageColors from "@/constants/language-colors.json";
import { prefetchRepoDetails, prefetchRoute } from "@/lib/prefetch";
import { encodeRepoId, formatCount } from "@/lib/utils";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = Math.min(Math.max(SCREEN_WIDTH * 0.7, 180), 260);

interface PinnedRepoCardProps {
  repo: PinnedRepoNode;
}

export function PinnedRepoCard({ repo }: PinnedRepoCardProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const urlParts = repo.url.split("/");
  const owner = urlParts[urlParts.length - 2] ?? "";
  const repoId = encodeRepoId(owner, repo.name);
  const route = `/(app)/repo/${repoId}`;

  const handlePress = useCallback(() => {
    router.push({ pathname: "/(app)/repo/[repoId]", params: { repoId } });
  }, [router, repoId]);

  const handlePressIn = useCallback(() => {
    prefetchRoute(route);
    prefetchRepoDetails(queryClient, owner, repo.name);
  }, [queryClient, owner, repo.name, route]);

  const langColor = repo.primaryLanguage?.name
    ? ((languageColors as Record<string, { color: string | null }>)[repo.primaryLanguage.name]
        ?.color ?? colors.textMuted)
    : null;

  const s = useMemo(() => buildStyles(colors), [colors]);

  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && s.cardPressed]}
      onPress={handlePress}
      onPressIn={handlePressIn}
    >
      <View style={s.topRow}>
        <Octicons name="repo" size={IconSize.sm} color={colors.textSecondary} />
        <Text style={s.repoName} numberOfLines={1}>
          {repo.name}
        </Text>
        {repo.isPrivate && <Badge label="Private" tone="private" colors={colors} />}
      </View>

      {repo.description ? (
        <Text style={s.description} numberOfLines={2}>
          {repo.description}
        </Text>
      ) : (
        <View style={s.descriptionSpacer} />
      )}

      <View style={s.footer}>
        {repo.primaryLanguage && (
          <View style={s.langRow}>
            <View style={[s.langDot, { backgroundColor: langColor ?? colors.textMuted }]} />
            <Text style={s.langName} numberOfLines={1}>
              {repo.primaryLanguage.name}
            </Text>
          </View>
        )}

        <View style={s.statsRow}>
          {repo.stargazerCount > 0 && (
            <View style={s.stat}>
              <Octicons name="star" size={IconSize.xs} color={colors.star} />
              <Text style={s.statText}>{formatCount(repo.stargazerCount)}</Text>
            </View>
          )}
          {repo.forkCount > 0 && (
            <View style={s.stat}>
              <Octicons name="repo-forked" size={IconSize.xs} color={colors.textMuted} />
              <Text style={s.statText}>{formatCount(repo.forkCount)}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    card: {
      width: CARD_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },

    cardPressed: {
      opacity: Interaction.pressedOpacity,
    },

    topRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },

    repoName: {
      flex: 1,
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.body,
      lineHeight: LineHeight.body,
      color: colors.accent,
    },

    description: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textSecondary,
      lineHeight: LineHeight.caption,
      flex: 1,
    },

    descriptionSpacer: {
      flex: 1,
    },

    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: "auto",
    },

    langRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      flex: 1,
    },

    langDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },

    langName: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      lineHeight: LineHeight.caption,
      color: colors.textSecondary,
    },

    statsRow: {
      flexDirection: "row",
      gap: Spacing.sm,
    },

    stat: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
    },

    statText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      lineHeight: LineHeight.caption,
      color: colors.textSecondary,
    },
  });
}
