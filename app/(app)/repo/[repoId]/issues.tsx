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

import { useIssues } from "@/hooks/useIssues";
import { useSearchSweep } from "@/hooks/useSearchSweep";
import { matchesIssueSearch, tokenizeSearchQuery } from "@/lib/list-search";
import { queryKeys } from "@/lib/query-client";
import type { GitHubIssue, GitHubLabel } from "@/types/github.types";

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

type IssueState = "open" | "closed";

const keyExtractor = (item: GitHubIssue) => String(item.id);

export default function IssuesScreen() {
  const { repoId } = useLocalSearchParams<{ repoId: string }>();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { colors } = useTheme();

  const [owner, repoName] = decodeRepoId(repoId ?? "");
  const [state, setState] = useState<IssueState>("open");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const { issues, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch } =
    useIssues(owner, repoName, state);

  const tokens = useMemo(() => tokenizeSearchQuery(search), [search]);
  const searching = tokens.length > 0;
  const filteredIssues = useMemo(
    () => (searching ? issues.filter((issue) => matchesIssueSearch(issue, tokens)) : issues),
    [issues, searching, tokens],
  );

  const { isCapped } = useSearchSweep({
    query: search,
    loadedCount: issues.length,
    hasNextPage,
    isFetchingNextPage,
    stopped: isError,
    fetchNextPage,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Issues",
      headerRight: () => (
        <Pressable
          hitSlop={12}
          style={{ marginRight: Spacing.sm, padding: Spacing.xs }}
          onPress={() =>
            WebBrowser.openBrowserAsync(`https://github.com/${owner}/${repoName}/issues`)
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
      queryKey: queryKeys.repoIssues(owner, repoName, state),
    });
    setRefreshing(false);
  }, [queryClient, owner, repoName, state]);

  const handleStateChange = useCallback((newState: IssueState) => {
    setState(newState);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: GitHubIssue }) => (
      <IssueItem issue={item} colors={colors} repoId={repoId ?? ""} />
    ),
    [colors, repoId],
  );

  const s = useMemo(() => buildStyles(colors), [colors]);

  const noMatchesSubtitle = isCapped
    ? `Only the first ${issues.length} ${state} issues loaded were searched. Refine the search to narrow it.`
    : `Every ${state} issue was searched. Try a shorter word, an author name, or a label.`;

  const ListEmpty = isLoading ? (
    <View style={s.centered}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  ) : isError && (issues.length === 0 || searching) ? (
    <View style={s.centered}>
      <Octicons name="alert" size={24} color={colors.danger} />
      <Text style={s.emptyTitle}>Failed to load issues</Text>
      <Pressable style={s.retryButton} onPress={() => refetch()}>
        <Text style={s.retryText}>Try again</Text>
      </Pressable>
    </View>
  ) : searching ? (
    hasNextPage && !isCapped ? (
      <View style={s.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={s.emptySubtitle}>Searching more {state} issues…</Text>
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
      <Octicons
        name={state === "open" ? "issue-opened" : "issue-closed"}
        size={32}
        color={colors.textMuted}
      />
      <Text style={s.emptyTitle}>No {state} issues</Text>
    </View>
  );

  const ListFooter = searching ? (
    isError || filteredIssues.length === 0 ? null : hasNextPage && !isCapped ? (
      <View style={s.searchingRow}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={s.footerText}>Searching more {state} issues…</Text>
      </View>
    ) : isCapped ? (
      <View style={s.footerLoader}>
        <Text style={s.footerText}>
          {filteredIssues.length} {filteredIssues.length === 1 ? "match" : "matches"} in the first{" "}
          {issues.length} {state} issues loaded. Refine the search to narrow it.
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
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search issues…" />
        <View style={s.filterRow}>
          <StateTab
            label="Open"
            active={state === "open"}
            onPress={() => handleStateChange("open")}
            colors={colors}
          />
          <StateTab
            label="Closed"
            active={state === "closed"}
            onPress={() => handleStateChange("closed")}
            colors={colors}
          />
        </View>
      </View>
      <FlashList
        data={filteredIssues}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={s.listContent}
        ItemSeparatorComponent={ListItemSeparator}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        keyboardShouldPersistTaps="handled"
        onEndReached={() => {
          if (hasNextPage) void fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        refreshControl={<PullToRefresh refreshing={refreshing} onRefresh={onRefresh} />}
        removeClippedSubviews
        drawDistance={300}
      />
    </View>
  );
}

const IssueItem = memo(function IssueItem({
  issue,
  colors,
  repoId,
}: {
  issue: GitHubIssue;
  colors: ColorTokens;
  repoId: string;
}) {
  const router = useRouter();

  const handlePress = useCallback(() => {
    router.push({
      pathname: "/(app)/repo/[repoId]/issue/[number]",
      params: { repoId, number: String(issue.number) },
    });
  }, [router, repoId, issue.number]);

  const isOpen = issue.state === "open";
  const iconColor = isOpen ? colors.success : colors.textMuted;
  const s = useMemo(() => buildStyles(colors), [colors]);

  return (
    <Pressable style={({ pressed }) => [s.item, pressed && s.itemPressed]} onPress={handlePress}>
      <View style={s.itemIcon}>
        <Octicons name={isOpen ? "issue-opened" : "issue-closed"} size={16} color={iconColor} />
      </View>

      <View style={s.itemBody}>
        <Text style={s.itemTitle} numberOfLines={2}>
          {issue.title}
        </Text>

        {issue.labels.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={s.labelsScroll}
            contentContainerStyle={s.labelsContent}
          >
            {issue.labels.slice(0, 4).map((label) => (
              <LabelPill key={label.id} label={label} />
            ))}
          </ScrollView>
        )}

        <View style={s.itemMeta}>
          {issue.user.avatar_url ? (
            <Image
              source={{ uri: issue.user.avatar_url }}
              style={s.authorAvatar}
              contentFit="cover"
              transition={100}
            />
          ) : null}
          <Text style={s.itemMetaText} numberOfLines={1}>
            #{issue.number} · {issue.user.login} · {relativeTime(issue.created_at)}
          </Text>
        </View>
      </View>

      {issue.comments > 0 && (
        <View style={s.commentsRow}>
          <Octicons name="comment" size={12} color={colors.textMuted} />
          <Text style={s.commentsText}>{issue.comments}</Text>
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
      style={[
        { backgroundColor: bg, borderColor: `#${label.color}50` },
        {
          borderRadius: Radius.full,
          borderWidth: 1,
          paddingHorizontal: Spacing.sm,
          paddingVertical: Spacing.xs,
        },
      ]}
    >
      <Text
        style={{
          fontFamily: FontFamily.medium,
          fontSize: FontSize.caption,
          color: text,
        }}
      >
        {label.name}
      </Text>
    </View>
  );
}

function StateTab({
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
    itemTitle: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.label,
      color: colors.textPrimary,
      lineHeight: FontSize.label * 1.5,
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
