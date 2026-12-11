import { describe, expect, it } from "vitest";
import { mergeCommentsWithTimeline } from "@/lib/timeline";
import type { GitHubComment, GitHubTimelineEvent } from "@/types/github.types";

const user = { id: 1, login: "gaurang-at-GitHub", avatar_url: "", html_url: "" };

function comment(id: number, created_at: string): GitHubComment {
  return {
    id,
    body: "Issue comment",
    user,
    created_at,
    updated_at: created_at,
    reactions: {
      total_count: 0,
      "+1": 0,
      "-1": 0,
      laugh: 0,
      hooray: 0,
      confused: 0,
      heart: 0,
      rocket: 0,
      eyes: 0,
    },
  };
}

describe("mergeCommentsWithTimeline", () => {
  it("keeps review requests and submitted reviews in chronological order", () => {
    const events: GitHubTimelineEvent[] = [
      {
        event: "reviewed",
        id: 6279437770,
        user,
        body: "Read through this again.",
        state: "commented",
        submitted_at: "2026-12-10T12:07:30Z",
      },
      {
        event: "review_requested",
        id: 38882056521,
        created_at: "2026-12-10T11:51:23Z",
        actor: { login: "atharvdange618", avatar_url: "" },
        requested_reviewer: user,
        requested_team: null,
      },
    ];

    const timeline = mergeCommentsWithTimeline([comment(1, "2026-12-10T11:48:54Z")], events);

    expect(timeline.map((item) => item.kind)).toEqual(["comment", "event", "event"]);
    expect(timeline[1]).toMatchObject({ created_at: "2026-12-10T11:51:23Z" });
    expect(timeline[2]).toMatchObject({ created_at: "2026-12-10T12:07:30Z" });
    expect(timeline[2].kind === "event" && timeline[2].event.event).toBe("reviewed");
  });

  it("drops timeline issue comments, which the comments endpoint already supplies", () => {
    const events: GitHubTimelineEvent[] = [{ event: "commented" }];

    expect(mergeCommentsWithTimeline([comment(1, "2026-12-10T11:48:54Z")], events)).toHaveLength(1);
  });

  it("drops event types the timeline renders nowhere", () => {
    const events: GitHubTimelineEvent[] = [{ event: "committed" }, { event: "mentioned" }];

    expect(mergeCommentsWithTimeline([], events)).toEqual([]);
  });
});
