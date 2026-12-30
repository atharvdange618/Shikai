import { DiffHunk } from "@/components/repo/DiffHunk";
import { type ColorTokens, FontFamily, FontSize, Radius, Spacing } from "@/constants/theme";
import { relativeTime } from "@/lib/utils";
import { buildThreads } from "@/lib/pr-review";
import type { GitHubReviewComment } from "@/types/github.types";
import { Octicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

export function ReviewThreadList({
  reviewComments,
  colors,
}: {
  reviewComments: GitHubReviewComment[];
  colors: ColorTokens;
}) {
  const s = useMemo(() => buildStyles(colors), [colors]);
  const threads = useMemo(() => buildThreads(reviewComments), [reviewComments]);

  if (threads.length === 0) return null;

  return (
    <View style={s.container}>
      <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>Review comments</Text>

      {threads.map((thread) => (
        <View
          key={thread.root.id}
          style={[s.threadCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={s.pathRow}>
            <Octicons name="diff" size={12} color={colors.textMuted} />
            <Text style={[s.pathText, { color: colors.textMuted }]}>
              {thread.path}
              {thread.line ? `:${thread.line}` : ""}
            </Text>
          </View>

          <View style={s.hunkWrapper}>
            <DiffHunk hunk={thread.diffHunk} fileName={thread.path} />
          </View>

          <ThreadComment comment={thread.root} colors={colors} s={s} />
          {thread.replies.map((reply) => (
            <View key={reply.id} style={s.threadReply}>
              <ThreadComment comment={reply} colors={colors} s={s} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function ThreadComment({
  comment,
  colors,
  s,
}: {
  comment: GitHubReviewComment;
  colors: ColorTokens;
  s: ReturnType<typeof buildStyles>;
}) {
  return (
    <View style={s.commentBlock}>
      <View style={s.commentHeader}>
        <Image
          source={{ uri: comment.user.avatar_url }}
          style={s.commentAvatar}
          contentFit="cover"
          transition={100}
        />
        <Text style={[s.commentAuthor, { color: colors.textPrimary }]}>{comment.user.login}</Text>
        <Text style={[s.commentTime, { color: colors.textMuted }]}>
          {relativeTime(comment.created_at)}
        </Text>
      </View>
      <Text style={[s.commentBody, { color: colors.textSecondary }]}>{comment.body}</Text>
    </View>
  );
}

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      gap: Spacing.sm,
    },
    sectionTitle: {
      fontFamily: FontFamily.semiBold,
      fontSize: FontSize.label,
    },
    threadCard: {
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: Radius.lg,
      padding: Spacing.sm,
      gap: Spacing.sm,
    },
    pathRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    pathText: {
      flex: 1,
      fontFamily: FontFamily.mono,
      fontSize: FontSize.caption,
    },
    hunkWrapper: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      borderRadius: Radius.md,
      overflow: "hidden",
    },
    commentBlock: {
      gap: Spacing.xs,
    },
    commentHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    commentAvatar: {
      width: 20,
      height: 20,
      borderRadius: 10,
    },
    commentAuthor: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.caption,
    },
    commentTime: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
    },
    commentBody: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.label,
      lineHeight: FontSize.label * 1.4,
    },
    threadReply: {
      marginLeft: Spacing.md,
      paddingLeft: Spacing.sm,
      borderLeftWidth: 2,
      borderLeftColor: colors.border,
    },
  });
}
