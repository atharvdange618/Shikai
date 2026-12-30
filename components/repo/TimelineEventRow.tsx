import { type ColorTokens, FontFamily, FontSize, Radius, Spacing } from "@/constants/theme";
import { timelineEventTime, type EventItem } from "@/lib/timeline";
import { encodeRepoId, relativeTime } from "@/lib/utils";
import { Octicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

function describeEvent(
  event: EventItem["event"],
  colors: ColorTokens,
): { icon: React.ComponentProps<typeof Octicons>["name"]; color: string; text: string } {
  const actor = event.event === "reviewed" ? event.user.login : (event.actor?.login ?? "someone");

  switch (event.event) {
    case "labeled":
      return {
        icon: "tag",
        color: colors.textMuted,
        text: `${actor} added the ${event.label.name} label`,
      };
    case "unlabeled":
      return {
        icon: "tag",
        color: colors.textMuted,
        text: `${actor} removed the ${event.label.name} label`,
      };
    case "closed":
      return { icon: "issue-closed", color: colors.danger, text: `${actor} closed this` };
    case "reopened":
      return { icon: "issue-reopened", color: colors.success, text: `${actor} reopened this` };
    case "merged":
      return { icon: "git-merge", color: colors.merged, text: `${actor} merged this` };
    case "head_ref_force_pushed":
    case "base_ref_force_pushed":
      return {
        icon: "repo-push",
        color: colors.textMuted,
        text: `${actor} force-pushed the branch`,
      };
    case "cross-referenced": {
      const src = event.source.issue;
      return {
        icon: "cross-reference",
        color: colors.textMuted,
        text: `${actor} linked ${src.repository.full_name}#${src.number}`,
      };
    }
    case "review_requested":
    case "review_request_removed": {
      const reviewer = event.requested_reviewer?.login ?? event.requested_team?.name ?? "someone";
      return {
        icon: "eye",
        color: colors.textMuted,
        text:
          event.event === "review_requested"
            ? `${actor} requested a review from ${reviewer}`
            : `${actor} removed the review request from ${reviewer}`,
      };
    }
    case "reviewed": {
      const reviewer = event.user.login;
      if (event.state === "approved")
        return {
          icon: "eye",
          color: colors.success,
          text: `${reviewer} approved these changes`,
        };
      if (event.state === "changes_requested")
        return {
          icon: "eye",
          color: colors.danger,
          text: `${reviewer} requested changes`,
        };
      if (event.state === "dismissed")
        return {
          icon: "eye",
          color: colors.textMuted,
          text: `${reviewer} dismissed their review`,
        };
      return {
        icon: "eye",
        color: colors.textMuted,
        text: `${reviewer} reviewed these changes`,
      };
    }
  }
}

export function TimelineEventRow({
  event,
  colors,
  currentRepoFullName,
}: {
  event: EventItem["event"];
  colors: ColorTokens;
  currentRepoFullName: string;
}) {
  const s = useMemo(() => buildStyles(), []);
  const display = describeEvent(event, colors);
  const isCrossRef = event.event === "cross-referenced";

  const handlePress = () => {
    if (event.event !== "cross-referenced") return;
    const src = event.source.issue;

    if (src.repository.full_name === currentRepoFullName) {
      const [owner, repo] = src.repository.full_name.split("/");
      router.push({
        pathname: src.pull_request
          ? "/(app)/repo/[repoId]/pr/[number]"
          : "/(app)/repo/[repoId]/issue/[number]",
        params: {
          repoId: encodeRepoId(owner, repo),
          number: String(src.number),
        },
      });
    } else {
      WebBrowser.openBrowserAsync(src.html_url).catch(() =>
        console.error("Could not open browser"),
      );
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [s.row, isCrossRef && pressed && s.rowPressed]}
      onPress={isCrossRef ? handlePress : undefined}
      disabled={!isCrossRef}
    >
      <View style={[s.iconWrap, { backgroundColor: colors.surfaceSecondary }]}>
        <Octicons name={display.icon} size={12} color={display.color} />
      </View>
      <Text style={[s.text, { color: colors.textSecondary }]} numberOfLines={2}>
        {display.text}
      </Text>
      <Text style={[s.time, { color: colors.textMuted }]}>
        {relativeTime(timelineEventTime(event))}
      </Text>
    </Pressable>
  );
}

function buildStyles() {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.xs + 2,
    },
    rowPressed: {
      opacity: 0.6,
    },
    iconWrap: {
      width: 22,
      height: 22,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    text: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
    },
    time: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.caption,
      flexShrink: 0,
    },
  });
}
