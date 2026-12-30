import { Octicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { memo, useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Badge } from "@/components/shared/Badge";
import languageColors from "@/constants/language-colors.json";
import {
  type ColorTokens,
  Control,
  FontFamily,
  FontSize,
  IconSize,
  Interaction,
  LineHeight,
  Radius,
  Spacing,
} from "@/constants/theme";
import { encodeRepoId, formatCount, relativeTime } from "@/lib/utils";
import { licenseDisplayName } from "@/components/repo/repo-detail/repo-detail-helpers";
import { useWatchlistStore } from "@/stores/watchlist.store";
import type { GitHubRepo, RepoListParams } from "@/types/github.types";

interface RepoCardProps {
  repo: GitHubRepo;
  sort?: RepoListParams["sort"];
  colors: ColorTokens;
  showOwner?: boolean;
  onPress?: (repo: GitHubRepo) => void;
  onPressIn?: (repo: GitHubRepo) => void;
  onTopicPress?: (topic: string) => void;
}

export const RepoCard = memo(function RepoCard({
  repo,
  sort = "pushed",
  colors,
  showOwner = true,
  onPress,
  onPressIn,
  onTopicPress,
}: RepoCardProps) {
  const s = useMemo(() => buildStyles(colors), [colors]);

  const repoId = encodeRepoId(repo.owner.login, repo.name);
  const isWatchlisted = useWatchlistStore((state) => state.watchlistIds.includes(repoId));
  const toggleWatchlist = useWatchlistStore((state) => state.toggleWatchlist);

  const handleBookmarkPress = useCallback(
    (e: { stopPropagation?: () => void }) => {
      e.stopPropagation?.();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      toggleWatchlist(repoId);
    },
    [repoId, toggleWatchlist],
  );

  const langColor = repo.language
    ? ((languageColors as Record<string, { color: string | null }>)[repo.language]?.color ??
      colors.textMuted)
    : null;

  const timestampValue =
    sort === "pushed" ? repo.pushed_at : sort === "created" ? repo.created_at : repo.updated_at;

  const timeAgo = useMemo(() => relativeTime(timestampValue), [timestampValue]);

  return (
    <Pressable
      style={({ pressed }) => [s.card, pressed && s.cardPressed]}
      onPress={onPress ? () => onPress(repo) : undefined}
      onPressIn={onPressIn ? () => onPressIn(repo) : undefined}
    >
      <View style={s.titleRow}>
        <Octicons name="repo" size={IconSize.sm} color={colors.textSecondary} style={s.repoIcon} />
        <Text style={s.repoName} numberOfLines={1}>
          {showOwner && (
            <>
              {repo.owner.login}
              <Text style={{ color: colors.textMuted }}> / </Text>
            </>
          )}
          {repo.name}
        </Text>
        {repo.fork && <Badge label="Fork" tone="fork" colors={colors} />}
        <Badge
          label={repo.private ? "Private" : "Public"}
          tone={repo.private ? "private" : "public"}
          colors={colors}
        />
        <Pressable
          onPress={handleBookmarkPress}
          hitSlop={8}
          style={s.bookmarkButton}
          accessibilityLabel={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
          accessibilityRole="button"
        >
          <Octicons
            name={isWatchlisted ? "bookmark-filled" : "bookmark"}
            size={IconSize.sm}
            color={isWatchlisted ? colors.accent : colors.textMuted}
          />
        </Pressable>
      </View>

      {repo.description ? (
        <Text style={s.description} numberOfLines={2}>
          {repo.description}
        </Text>
      ) : null}

      <View style={s.metaRow}>
        {repo.language ? (
          <View style={s.metaItem}>
            <View
              style={[s.langDot, langColor ? { backgroundColor: langColor } : s.langDotDefault]}
            />
            <Text style={s.metaText}>{repo.language}</Text>
          </View>
        ) : null}

        {repo.stargazers_count > 0 && (
          <View style={s.metaItem}>
            <Octicons name="star" size={IconSize.xs} color={colors.star} />
            <Text style={s.metaText}>{formatCount(repo.stargazers_count)}</Text>
          </View>
        )}

        {repo.forks_count > 0 && (
          <View style={s.metaItem}>
            <Octicons name="repo-forked" size={IconSize.xs} color={colors.textMuted} />
            <Text style={s.metaText}>{formatCount(repo.forks_count)}</Text>
          </View>
        )}

        {repo.open_issues_count > 0 && (
          <View style={s.metaItem}>
            <Octicons name="issue-opened" size={IconSize.xs} color={colors.textMuted} />
            <Text style={s.metaText}>{formatCount(repo.open_issues_count)}</Text>
          </View>
        )}

        {repo.license && (
          <View style={s.metaItem}>
            <Octicons name="law" size={IconSize.xs} color={colors.textMuted} />
            <Text style={s.metaText}>{licenseDisplayName(repo.license)}</Text>
          </View>
        )}

        <View style={[s.metaItem, s.metaRight]}>
          <Text style={s.metaText}>{timeAgo}</Text>
        </View>
      </View>

      {repo.topics.length > 0 && (
        <View style={s.topicsContainer}>
          {repo.topics.slice(0, 4).map((topic) => (
            <Pressable
              key={topic}
              style={s.topicPill}
              onPress={(e) => {
                e.stopPropagation();
                onTopicPress?.(topic);
              }}
            >
              <Text style={s.topicText}>{topic}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </Pressable>
  );
});

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    card: {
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

    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },

    bookmarkButton: {
      width: Control.compact,
      height: Control.compact,
      alignItems: "center",
      justifyContent: "center",
    },

    repoIcon: {
      flexShrink: 0,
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
      fontSize: FontSize.label,
      color: colors.textSecondary,
      lineHeight: LineHeight.label,
    },

    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: Spacing.sm,
    },

    metaItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
    },

    metaRight: {
      flex: 1,
      justifyContent: "flex-end",
    },

    metaText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      lineHeight: LineHeight.caption,
      color: colors.textSecondary,
    },

    langDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },

    langDotDefault: {
      backgroundColor: colors.textMuted,
    },

    topicsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: Spacing.xs,
    },

    topicPill: {
      backgroundColor: colors.accentSubtle,
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
    },

    topicText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.caption,
      lineHeight: LineHeight.caption,
      color: colors.accent,
    },
  });
}
