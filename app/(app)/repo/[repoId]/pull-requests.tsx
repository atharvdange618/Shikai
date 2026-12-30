import { ListItemSeparator } from "@/components/shared/ListItemSeparator";
import { PullToRefresh } from "@/components/shared/PullToRefresh";
import { SearchBar } from "@/components/shared/SearchBar";
import { Octicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { usePullRequests } from "@/hooks/usePullRequests";
import { useSearchSweep } from "@/hooks/useSearchSweep";
import { matchesPullRequestSearch, tokenizeSearchQuery } from "@/lib/list-search";
import { queryKeys } from "@/lib/query-client";
import type { GitHubLabel, GitHubPullRequest } from "@/types/github.types";

import {
  AvatarSize,
  type ColorTokens,
  FontFamily,
  FontSize,
  Layout,
  Radius,
  Spacing,
  useTheme,
} from "@/constants/theme";
import { decodeRepoId, relativeTime } from "@/lib/utils";

type PRState = "open" | "closed";

type PRFilter = "open" | "closed" | "merged";

const keyExtractor = (item: GitHubPullRequest) => String(item.id);

export default function PullRequestsScreen() {
  const { repoId } = useLocalSearchParams<{ repoId: string }>();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { colors } = useTheme();

  const [owner, repoName] = decodeRepoId(repoId ?? "");
  const [filter, setFilter] = useState<PRFilter>("open");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const apiState: PRState = filter === "open" ? "open" : "closed";

  const {
    pullRequests: allPRs,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = usePullRequests(owner, repoName, apiState);

  const pullRequests =
    filter === "merged"
      ? allPRs.filter((pr) => pr.merged_at !== null)
      : filter === "closed"
        ? allPRs.filter((pr) => pr.merged_at === null)
        : allPRs;

  const tokens = useMemo(() => tokenizeSearchQuery(search), [search]);
  const searching = tokens.length > 0;
  const filteredPullRequests = useMemo(
    () =>
      searching ? pullRequests.filter((pr) => matchesPullRequestSearch(pr, tokens)) : pullRequests,
    [pullRequests, searching, tokens],
  );

  const { isCapped } = useSearchSweep({
    query: search,
    loadedCount: allPRs.length,
    hasNextPage,
    isFetchingNextPage,
    stopped: isError,
    fetchNextPage,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Pull Requests",
      headerRight: () => (
        <Pressable
          hitSlop={12}
          style={{ marginRight: Spacing.sm, padding: Spacing.xs }}
          onPress={() =>
            WebBrowser.openBrowserAsync(`https://github.com/${owner}/${repoName}/pulls`)
          }
        >
          <Octicons name="link-external" size={16} color={colors.accent} />
        </Pressable>
      ),
    });
  }, [navigation, owner, repoName, colors.accent]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({
      queryKey: queryKeys.repoPullRequests(owner, repoName, apiState),
    });
    setRefreshing(false);
  }, [queryClient, owner, repoName, apiState]);

  const renderItem = useCallback(
    ({ item }: { item: GitHubPullRequest }) => (
      <PRItem pr={item} colors={colors} repoId={repoId ?? ""} />
    ),
    [colors, repoId],
  );

  const s = useMemo(() => buildStyles(colors), [colors]);

  const noMatchesSubtitle = isCapped
    ? `Only the first ${allPRs.length} ${apiState} pull requests loaded were searched. Refine the search to narrow it.`
    : `Every ${filter} pull request was searched. Try a shorter word, an author name, a label, or a branch name.`;

  const ListEmpty = isLoading ? (
    <View style={s.centered}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  ) : isError && (allPRs.length === 0 || searching) ? (
    <View style={s.centered}>
      <Octicons name="alert" size={24} color={colors.danger} />
      <Text style={s.emptyTitle}>Failed to load pull requests</Text>
      <Pressable style={s.retryButton} onPress={() => refetch()}>
        <Text style={s.retryText}>Try again</Text>
      </Pressable>
    </View>
  ) : searching ? (
    hasNextPage && !isCapped ? (
      <View style={s.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={s.emptySubtitle}>Searching more {apiState} pull requests…</Text>
      </View>
    ) : (
      <View style={s.centered}>
        <Octicons name="search" size={32} color={colors.textMuted} />
        <Text style={s.emptyTitle}>No matches for “{search.trim()}”</Text>
        <Text style={s.emptySubtitle}>{noMatchesSubtitle}</Text>
        <Pressable style={s.retryButton} onPress={() => setSearch("")}>
          <Text style={s.retryText}>Clear search</Text>
        </Pressable>
      </View>
    )
  ) : (
    <View style={s.centered}>
      <Octicons name="git-pull-request" size={32} color={colors.textMuted} />
      <Text style={s.emptyTitle}>No {filter} pull requests</Text>
    </View>
  );

  const ListFooter = searching ? (
    isError || filteredPullRequests.length === 0 ? null : hasNextPage && !isCapped ? (
      <View style={s.searchingRow}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={s.footerText}>Searching more {apiState} pull requests…</Text>
      </View>
    ) : isCapped ? (
      <View style={s.footerLoader}>
        <Text style={s.footerText}>
          {filteredPullRequests.length} {filteredPullRequests.length === 1 ? "match" : "matches"} in
          the first {allPRs.length} {apiState} pull requests loaded. Refine the search to narrow it.
        </Text>
      </View>
    ) : null
  ) : isFetchingNextPage ? (
    <View style={s.footerLoader}>
      <ActivityIndicator size="small" color={colors.accent} />
    </View>
  ) : null;

  return (
    <View style={s.container}>
      <View style={s.searchBlock}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search pull requests…" />
        <View style={s.filterRow}>
          {(["open", "closed", "merged"] as PRFilter[]).map((f) => (
            <FilterTab
              key={f}
              label={f.charAt(0).toUpperCase() + f.slice(1)}
              active={filter === f}
              onPress={() => setFilter(f)}
              colors={colors}
            />
          ))}
        </View>
      </View>
      <FlashList
        data={filteredPullRequests}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={s.listContent}
        ItemSeparatorComponent={ListItemSeparator}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        keyboardShouldPersistTaps="handled"
        onEndReached={() => {
          if (hasNextPage && filter !== "merged") void fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={onRefresh} />}
        removeClippedSubviews
        drawDistance={300}
      />
    </View>
  );
}

const PRItem = memo(function PRItem({
  pr,
  colors,
  repoId,
}: {
  pr: GitHubPullRequest;
  colors: ColorTokens;
  repoId: string;
}) {
  const router = useRouter();

  const handlePress = useCallback(() => {
    router.push({
      pathname: "/(app)/repo/[repoId]/pr/[number]",
      params: { repoId, number: String(pr.number) },
    });
  }, [router, repoId, pr.number]);

  const s = useMemo(() => buildStyles(colors), [colors]);

  const isMerged = pr.merged_at !== null;
  const isOpen = pr.state === "open";

  let iconName: React.ComponentProps<typeof Octicons>["name"] = "git-pull-request";
  let iconColor: string = colors.success;

  if (pr.draft) {
    iconName = "git-pull-request-draft";
    iconColor = colors.textMuted;
  } else if (isMerged) {
    iconName = "git-merge";
    iconColor = colors.merged;
  } else if (!isOpen) {
    iconName = "git-pull-request-closed";
    iconColor = colors.danger;
  }

  const totalComments = pr.comments + pr.review_comments;

  return (
    <Pressable style={({ pressed }) => [s.item, pressed && s.itemPressed]} onPress={handlePress}>
      <View style={s.itemIcon}>
        <Octicons name={iconName} size={16} color={iconColor} />
      </View>

      <View style={s.itemBody}>
        <View style={s.titleRow}>
          <Text style={s.itemTitle} numberOfLines={2}>
            {pr.title}
          </Text>
          {pr.draft && (
            <View style={s.draftBadge}>
              <Text style={s.draftText}>Draft</Text>
            </View>
          )}
        </View>

        <View style={s.branchRow}>
          <Octicons name="git-branch" size={10} color={colors.textMuted} />
          <Text style={s.branchText} numberOfLines={1}>
            {pr.base.ref}
            <Text style={s.branchArrow}> ← </Text>
            {pr.head.ref}
          </Text>
        </View>

        {pr.labels.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={s.labelsScroll}
            contentContainerStyle={s.labelsContent}
          >
            {pr.labels.slice(0, 4).map((label) => (
              <LabelPill key={label.id} label={label} />
            ))}
          </ScrollView>
        )}

        <View style={s.itemMeta}>
          {pr.user.avatar_url ? (
            <Image
              source={{ uri: pr.user.avatar_url }}
              style={s.authorAvatar}
              contentFit="cover"
              transition={100}
            />
          ) : null}
          <Text style={s.itemMetaText} numberOfLines={1}>
            #{pr.number} · {pr.user.login} · {relativeTime(pr.created_at)}
          </Text>
        </View>
      </View>

      {totalComments > 0 && (
        <View style={s.commentsRow}>
          <Octicons name="comment" size={12} color={colors.textMuted} />
          <Text style={s.commentsText}>{totalComments}</Text>
        </View>
      )}
    </Pressable>
  );
});

function LabelPill({ label }: { label: GitHubLabel }) {
  const bg = `#${label.color}28`;
  const text = `#${label.color}`;

  return (
    <View
      style={{
        backgroundColor: bg,
        borderColor: `#${label.color}50`,
        borderRadius: Radius.full,
        borderWidth: 1,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
      }}
    >
      <Text style={{ fontFamily: FontFamily.medium, fontSize: FontSize.caption, color: text }}>
        {label.name}
      </Text>
    </View>
  );
}

function FilterTab({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ColorTokens;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: "center",
        paddingVertical: Spacing.sm,
        borderBottomWidth: active ? 2 : 0,
        borderBottomColor: colors.accent,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          fontFamily: FontFamily.medium,
          fontSize: FontSize.label,
          color: active ? colors.accent : colors.textMuted,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingHorizontal: Layout.screenPadding,
      paddingBottom: Spacing.xxl,
    },
    searchBlock: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Spacing.md,
    },
    filterRow: {
      flexDirection: "row",
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      marginTop: Spacing.sm,
    },
    item: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.md,
      paddingVertical: Spacing.md,
    },
    itemPressed: {
      opacity: 0.6,
    },
    itemIcon: {
      marginTop: Spacing.xs,
      flexShrink: 0,
    },
    itemBody: {
      flex: 1,
      gap: Spacing.xs,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.xs,
    },
    itemTitle: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.label,
      color: colors.textPrimary,
      lineHeight: FontSize.label * 1.5,
      flex: 1,
    },
    draftBadge: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      marginTop: Spacing.xs,
    },
    draftText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.caption,
      color: colors.textMuted,
    },
    branchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    branchText: {
      fontFamily: FontFamily.mono,
      fontSize: FontSize.caption,
      color: colors.textSecondary,
      flex: 1,
    },
    branchArrow: {
      color: colors.textMuted,
    },
    labelsScroll: {
      marginTop: Spacing.xs,
    },
    labelsContent: {
      gap: Spacing.xs,
    },
    itemMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      marginTop: Spacing.xs,
    },
    authorAvatar: {
      width: AvatarSize.xs - 4,
      height: AvatarSize.xs - 4,
      borderRadius: (AvatarSize.xs - 4) / 2,
    },
    itemMetaText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textMuted,
      flex: 1,
    },
    commentsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      flexShrink: 0,
      marginTop: Spacing.xs,
    },
    commentsText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textMuted,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    centered: {
      paddingTop: Spacing["3xl"],
      alignItems: "center",
      gap: Spacing.md,
    },
    emptyTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.body,
      color: colors.textSecondary,
      textAlign: "center",
      paddingHorizontal: Spacing.xl,
    },
    emptySubtitle: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.label,
      color: colors.textMuted,
      textAlign: "center",
      paddingHorizontal: Spacing.xl,
    },
    searchingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.lg,
    },
    footerText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      color: colors.textMuted,
      textAlign: "center",
    },
    retryButton: {
      backgroundColor: colors.accent,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      minHeight: 48,
      justifyContent: "center",
    },
    retryText: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.body,
      color: "#FFFFFF",
    },
    footerLoader: {
      paddingVertical: Spacing.lg,
      alignItems: "center",
    },
  });
}
