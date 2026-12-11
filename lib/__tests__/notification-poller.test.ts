import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  store,
  getStoredPAT,
  fetchParticipatingNotifications,
  fetchNotificationComment,
  fetchNotificationCheckRun,
  fetchPullRequestReviews,
  fetchPATOwner,
  fetchPullRequestCommits,
  isRateLimited,
  GitHubApiError,
} = vi.hoisted(() => ({
  store: new Map<string, string>(),
  getStoredPAT: vi.fn(),
  fetchParticipatingNotifications: vi.fn(),
  fetchNotificationComment: vi.fn(),
  fetchNotificationCheckRun: vi.fn(),
  fetchPullRequestReviews: vi.fn(),
  fetchPATOwner: vi.fn(),
  fetchPullRequestCommits: vi.fn(),
  isRateLimited: vi.fn(() => false),
  GitHubApiError: class GitHubApiError extends Error {
    constructor(
      public status: number,
      message: string,
    ) {
      super(message);
    }
  },
}));

vi.mock("@/lib/axios", () => ({ GitHubApiError, isRateLimited }));
vi.mock("@/lib/secure-storage", () => ({ getStoredPAT }));
vi.mock("@/lib/github-rest", () => ({
  fetchParticipatingNotifications,
  fetchNotificationComment,
  fetchNotificationCheckRun,
  fetchPullRequestReviews,
  fetchPATOwner,
  fetchPullRequestCommits,
}));
vi.mock("@/lib/mmkv", () => ({
  mmkv: {
    getString: (k: string) => store.get(k),
    set: (k: string, v: string) => store.set(k, v),
    remove: (k: string) => store.delete(k),
  },
}));

import {
  getLastPoll,
  MAX_ALERTS,
  planAlerts,
  pollNotifications,
  recordPoll,
  resetNotificationPoller,
} from "@/lib/notification-poller";
import type { GitHubNotification } from "@/types/github.types";

const MARKER_KEY = "notification-alerts.marker";
const ETAG_KEY = "notification-alerts.etag";

function thread(
  id: string,
  updatedAt: string,
  unread = true,
  overrides: Partial<GitHubNotification> = {},
): GitHubNotification {
  return {
    id,
    unread,
    reason: "review_requested",
    updated_at: updatedAt,
    last_read_at: null,
    subject: {
      title: `Thread ${id}`,
      url: `https://api.github.com/repos/o/r/pulls/${id}`,
      latest_comment_url: null,
      type: "PullRequest",
    },
    repository: { full_name: "o/r" },
    ...overrides,
  } as GitHubNotification;
}

const MARKER = "2026-10-15T10:00:00Z";

describe("planAlerts", () => {
  it("alerts on unread threads newer than the marker, newest first", () => {
    const { alerts, overflow } = planAlerts(
      [
        thread("1", "2026-10-15T10:05:00Z"),
        thread("2", "2026-10-15T10:10:00Z"),
        thread("old", "2026-10-15T09:00:00Z"),
        thread("same", MARKER),
        thread("read", "2026-10-15T10:20:00Z", false),
      ],
      MARKER,
    );
    expect(alerts.map((a) => a.threadId)).toEqual(["2", "1"]);
    expect(alerts[0]).toEqual({
      threadId: "2",
      title: "Thread 2",
      repoFullName: "o/r",
      subjectType: "PullRequest",
      subjectUrl: "https://api.github.com/repos/o/r/pulls/2",
      reason: "review_requested",
      subjectNumber: 2,
      updatedAt: "2026-10-15T10:10:00Z",
      latestCommentUrl: null,
      headline: null,
      snippet: null,
    });
    expect(overflow).toBe(0);
  });

  it(`caps at ${MAX_ALERTS} alerts and counts the rest as overflow`, () => {
    const threads = ["1", "2", "3", "4", "5"].map((id) => thread(id, `2026-10-15T10:0${id}:00Z`));
    const { alerts, overflow } = planAlerts(threads, MARKER);
    expect(alerts.map((a) => a.threadId)).toEqual(["5", "4", "3"]);
    expect(overflow).toBe(2);
  });

  it("moves the marker to the newest thread seen, read or not", () => {
    const { nextMarker } = planAlerts(
      [thread("1", "2026-10-15T10:05:00Z"), thread("2", "2026-10-15T11:00:00Z", false)],
      MARKER,
    );
    expect(nextMarker).toBe("2026-10-15T11:00:00Z");
  });

  it("never moves the marker backwards", () => {
    const { nextMarker } = planAlerts([thread("old", "2026-10-15T09:00:00Z")], MARKER);
    expect(nextMarker).toBe(MARKER);
  });

  describe("threads GitHub already marked read", () => {
    function readThread(id: string, updatedAt: string, lastReadAt: string) {
      return { ...thread(id, updatedAt, false), last_read_at: lastReadAt };
    }

    it("alerts when an email preload read it seconds after the update", () => {
      const { alerts } = planAlerts(
        [readThread("preload", "2026-10-15T10:05:00Z", "2026-10-15T10:05:03Z")],
        MARKER,
      );
      expect(alerts.map((a) => a.threadId)).toEqual(["preload"]);
    });

    it("skips threads the user's own activity updated", () => {
      const { alerts } = planAlerts(
        [readThread("mine", "2026-10-15T10:05:00Z", "2026-10-15T09:30:00Z")],
        MARKER,
      );
      expect(alerts).toEqual([]);
    });

    it("skips threads the user read by hand minutes later", () => {
      const { alerts } = planAlerts(
        [readThread("by-hand", "2026-10-15T10:05:00Z", "2026-10-15T10:20:00Z")],
        MARKER,
      );
      expect(alerts).toEqual([]);
    });
  });
});

describe("pollNotifications", () => {
  beforeEach(() => {
    store.clear();
    getStoredPAT.mockReset().mockResolvedValue("ghp_abc");
    fetchParticipatingNotifications.mockReset();
    fetchNotificationComment.mockReset().mockResolvedValue(null);
    fetchNotificationCheckRun.mockReset().mockResolvedValue(null);
    fetchPullRequestReviews.mockReset().mockResolvedValue({ reviews: [], pagination: {} });
    fetchPATOwner.mockReset().mockResolvedValue("atharvdange618");
    fetchPullRequestCommits.mockReset().mockResolvedValue({ commits: [], pagination: {} });
    isRateLimited.mockReset().mockReturnValue(false);
  });

  afterEach(() => vi.useRealTimers());

  it("does nothing without a PAT", async () => {
    getStoredPAT.mockResolvedValue(null);
    await expect(pollNotifications()).resolves.toEqual({ kind: "no-pat" });
    expect(fetchParticipatingNotifications).not.toHaveBeenCalled();
  });

  describe("first run", () => {
    it("seeds the marker from the newest thread and posts nothing", async () => {
      store.set(ETAG_KEY, "stale");
      fetchParticipatingNotifications.mockResolvedValue({
        modified: true,
        notifications: [thread("1", "2026-10-15T10:05:00Z"), thread("2", "2026-10-15T10:10:00Z")],
        etag: '"etag-2"',
      });

      await expect(pollNotifications()).resolves.toEqual({ kind: "seeded" });
      expect(store.get(MARKER_KEY)).toBe("2026-10-15T10:10:00Z");
      expect(store.get(ETAG_KEY)).toBe('"etag-2"');
      expect(fetchParticipatingNotifications).toHaveBeenCalledWith("ghp_abc", null);
      expect(fetchPullRequestReviews).not.toHaveBeenCalled();
    });

    it("alerts on the first new thread after an empty poll despite a fast phone clock", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-10-15T12:00:00Z"));
      fetchParticipatingNotifications
        .mockResolvedValueOnce({ modified: true, notifications: [], etag: '"empty"' })
        .mockResolvedValueOnce({ modified: false })
        .mockResolvedValue({
          modified: true,
          notifications: [thread("new", "2026-10-15T10:15:00Z")],
          etag: '"new"',
        });

      await expect(pollNotifications()).resolves.toEqual({ kind: "seeded" });
      await expect(pollNotifications()).resolves.toEqual({ kind: "not-modified" });
      expect(fetchParticipatingNotifications).toHaveBeenNthCalledWith(2, "ghp_abc", '"empty"');
      await expect(pollNotifications()).resolves.toMatchObject({
        kind: "checked",
        alerts: [{ threadId: "new" }],
      });
      await expect(pollNotifications()).resolves.toEqual({
        kind: "checked",
        alerts: [],
        overflow: 0,
      });
    });

    it("recovers an existing marker that was seeded from the phone clock", async () => {
      store.set(MARKER_KEY, "2026-10-15T12:00:00.123Z");
      store.set(ETAG_KEY, '"empty"');
      fetchParticipatingNotifications
        .mockResolvedValueOnce({ modified: false })
        .mockResolvedValueOnce({
          modified: true,
          notifications: [thread("new", "2026-10-15T10:15:00Z")],
          etag: '"new"',
        });

      await expect(pollNotifications()).resolves.toEqual({ kind: "not-modified" });
      expect(fetchParticipatingNotifications).toHaveBeenNthCalledWith(1, "ghp_abc", '"empty"');
      await expect(pollNotifications()).resolves.toMatchObject({
        kind: "checked",
        alerts: [{ threadId: "new" }],
      });
      expect(store.get(MARKER_KEY)).toBe("2026-10-15T10:15:00Z");
    });
  });

  it("sends the stored ETag and stops on 304", async () => {
    store.set(MARKER_KEY, MARKER);
    store.set(ETAG_KEY, '"etag-1"');
    fetchParticipatingNotifications.mockResolvedValue({ modified: false });

    await expect(pollNotifications()).resolves.toEqual({ kind: "not-modified" });
    expect(fetchParticipatingNotifications).toHaveBeenCalledWith("ghp_abc", '"etag-1"');
    expect(store.get(MARKER_KEY)).toBe(MARKER);
  });

  it("keeps fractional GitHub timestamps distinct from legacy phone timestamps", async () => {
    fetchParticipatingNotifications.mockResolvedValue({
      modified: true,
      notifications: [thread("old", "2026-10-15T10:05:00.123Z")],
      etag: null,
    });

    await expect(pollNotifications()).resolves.toEqual({ kind: "seeded" });
    await expect(pollNotifications()).resolves.toEqual({
      kind: "checked",
      alerts: [],
      overflow: 0,
    });
  });

  it("returns capped alerts and saves the new marker and ETag", async () => {
    store.set(MARKER_KEY, MARKER);
    fetchParticipatingNotifications.mockResolvedValue({
      modified: true,
      notifications: ["1", "2", "3", "4"].map((id) => thread(id, `2026-10-15T10:0${id}:00Z`)),
      etag: '"etag-4"',
    });

    const result = await pollNotifications();
    expect(result.kind).toBe("checked");
    if (result.kind !== "checked") return;
    expect(result.alerts.map((a) => a.threadId)).toEqual(["4", "3", "2"]);
    expect(result.overflow).toBe(1);
    expect(store.get(MARKER_KEY)).toBe("2026-10-15T10:04:00Z");
    expect(store.get(ETAG_KEY)).toBe('"etag-4"');
  });

  describe("alert enrichment", () => {
    beforeEach(() => store.set(MARKER_KEY, MARKER));

    function pollWith(notifications: GitHubNotification[]) {
      fetchParticipatingNotifications.mockResolvedValue({
        modified: true,
        notifications,
        etag: '"etag-x"',
      });
      return pollNotifications();
    }

    it("names the commenter and snippet for a mention", async () => {
      const commentUrl = "https://api.github.com/repos/o/r/issues/comments/99";
      fetchNotificationComment.mockResolvedValue({
        user: { login: "gaurang-at-GitHub" },
        body: "@atharvdange618 hi **there**",
      });

      const result = await pollWith([
        thread("9", "2026-10-15T10:05:00Z", true, {
          reason: "mention",
          subject: {
            title: "Thread 9",
            url: "https://api.github.com/repos/o/r/issues/78",
            latest_comment_url: commentUrl,
            type: "Issue",
          },
        }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(fetchNotificationComment).toHaveBeenCalledWith("ghp_abc", commentUrl);
      expect(result.alerts[0]).toMatchObject({
        headline: "@gaurang-at-GitHub mentioned you in this issue",
        snippet: "@atharvdange618 hi there",
      });
    });

    it("names the latest approval inside the poll window", async () => {
      fetchPullRequestReviews.mockResolvedValue({
        reviews: [
          {
            user: { login: "gaurang-at-GitHub" },
            state: "APPROVED",
            submitted_at: "2026-10-15T10:04:00Z",
            body: "LGTM",
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(fetchPullRequestReviews).toHaveBeenCalledWith("o", "r", 93, 1, "ghp_abc");
      expect(result.alerts[0]).toMatchObject({
        headline: "@gaurang-at-GitHub approved your pull request",
        snippet: "LGTM",
      });
    });

    it("ignores a review from before the marker instead of crediting it", async () => {
      fetchPullRequestReviews.mockResolvedValue({
        reviews: [
          {
            user: { login: "gaurang-at-GitHub" },
            state: "APPROVED",
            submitted_at: "2026-10-15T09:00:00Z",
            body: "old approval",
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts[0].headline).toBe(null);
      expect(result.alerts[0].snippet).toBe(null);
    });

    it("suppresses the alert when the latest comment is the owner's own", async () => {
      fetchNotificationComment.mockResolvedValue({
        user: { login: "atharvdange618" },
        body: "Live pass done locally.",
      });

      const result = await pollWith([
        thread("129", "2026-10-15T10:05:00Z", true, {
          reason: "author",
          subject: {
            title: "Thread 129",
            url: "https://api.github.com/repos/o/r/pulls/129",
            latest_comment_url: "https://api.github.com/repos/o/r/issues/comments/100",
            type: "PullRequest",
          },
        }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts).toEqual([]);
    });

    it("suppresses the alert when the latest review is the owner's own", async () => {
      fetchPullRequestReviews.mockResolvedValue({
        reviews: [
          {
            user: { login: "atharvdange618" },
            state: "COMMENTED",
            submitted_at: "2026-10-15T10:04:00Z",
            body: "my own review",
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts).toEqual([]);
    });

    it("names the pusher when the thread last moved by a push", async () => {
      fetchPullRequestCommits.mockResolvedValue({
        commits: [
          {
            author: { login: "gaurang-at-GitHub" },
            commit: {
              author: { name: "Gaurang", date: "2026-10-15T10:04:00Z" },
              message: "fix(the thing)\n\nDetails here",
            },
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(fetchPullRequestCommits).toHaveBeenCalledWith("o", "r", 93, 1, "ghp_abc");
      expect(result.alerts[0]).toMatchObject({
        headline: "@gaurang-at-GitHub pushed to this pull request",
        snippet: "fix(the thing)\n\nDetails here",
      });
    });

    it("suppresses the alert when the latest push is the owner's own", async () => {
      fetchPullRequestCommits.mockResolvedValue({
        commits: [
          {
            author: { login: "atharvdange618" },
            commit: {
              author: { name: "Atharv", date: "2026-10-15T10:04:00Z" },
              message: "my own push",
            },
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts).toEqual([]);
    });

    it("keeps the plain alert when the latest push predates the marker", async () => {
      fetchPullRequestCommits.mockResolvedValue({
        commits: [
          {
            author: { login: "gaurang-at-GitHub" },
            commit: {
              author: { name: "Gaurang", date: "2026-10-15T09:00:00Z" },
              message: "old push",
            },
          },
        ],
        pagination: {},
      });

      const result = await pollWith([
        thread("93", "2026-10-15T10:05:00Z", true, { reason: "author" }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts).toHaveLength(1);
      expect(result.alerts[0].headline).toBe(null);
    });

    it("posts the plain alert when the enrichment fetch fails", async () => {
      fetchNotificationComment.mockRejectedValue(new Error("offline"));
      const commentUrl = "https://api.github.com/repos/o/r/issues/comments/99";

      const result = await pollWith([
        thread("9", "2026-10-15T10:05:00Z", true, {
          reason: "mention",
          subject: {
            title: "Thread 9",
            url: "https://api.github.com/repos/o/r/issues/78",
            latest_comment_url: commentUrl,
            type: "Issue",
          },
        }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(result.alerts).toHaveLength(1);
      expect(result.alerts[0].headline).toBe(null);
    });

    it("skips enrichment while rate limited", async () => {
      isRateLimited.mockReturnValue(true);
      const commentUrl = "https://api.github.com/repos/o/r/issues/comments/99";

      const result = await pollWith([
        thread("9", "2026-10-15T10:05:00Z", true, {
          subject: {
            title: "Thread 9",
            url: "https://api.github.com/repos/o/r/issues/78",
            latest_comment_url: commentUrl,
            type: "Issue",
          },
          reason: "mention",
        }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(fetchNotificationComment).not.toHaveBeenCalled();
      expect(result.alerts[0].headline).toBe(null);
    });

    it("names the outcome for a failed check run", async () => {
      fetchNotificationCheckRun.mockResolvedValue({
        name: "build-and-test",
        status: "completed",
        conclusion: "failure",
      });
      const runUrl = "https://api.github.com/repos/o/r/check-runs/7";

      const result = await pollWith([
        thread("7", "2026-10-15T10:05:00Z", true, {
          reason: "ci_activity",
          subject: {
            title: "build-and-test",
            url: runUrl,
            latest_comment_url: null,
            type: "CheckRun",
          },
        }),
      ]);

      expect(result.kind).toBe("checked");
      if (result.kind !== "checked") return;
      expect(fetchNotificationCheckRun).toHaveBeenCalledWith("ghp_abc", runUrl);
      expect(result.alerts[0].headline).toBe("Checks failed: build-and-test");
    });
  });

  it("reports a 401 without touching the marker", async () => {
    store.set(MARKER_KEY, MARKER);
    fetchParticipatingNotifications.mockRejectedValue(new GitHubApiError(401, "Bad credentials"));

    await expect(pollNotifications()).resolves.toEqual({ kind: "unauthorized" });
    expect(store.get(MARKER_KEY)).toBe(MARKER);
  });

  it("rethrows other errors so the task can report a failure", async () => {
    store.set(MARKER_KEY, MARKER);
    fetchParticipatingNotifications.mockRejectedValue(new GitHubApiError(500, "boom"));
    await expect(pollNotifications()).rejects.toThrow("boom");
  });

  it("starts over after a reset", async () => {
    store.set(MARKER_KEY, MARKER);
    store.set(ETAG_KEY, '"etag-1"');
    resetNotificationPoller();
    fetchParticipatingNotifications.mockResolvedValue({
      modified: true,
      notifications: [thread("1", "2026-10-15T10:05:00Z")],
      etag: null,
    });

    await expect(pollNotifications()).resolves.toEqual({ kind: "seeded" });
    expect(fetchParticipatingNotifications).toHaveBeenCalledWith("ghp_abc", null);
  });
});

describe("last poll", () => {
  beforeEach(() => store.clear());

  afterEach(() => vi.useRealTimers());

  it("is null before the first poll", () => {
    expect(getLastPoll()).toBeNull();
  });

  it("returns the outcome and time of the latest poll", () => {
    vi.useFakeTimers({ now: new Date("2026-10-20T16:00:00Z") });
    recordPoll("not-modified");
    vi.setSystemTime(new Date("2026-10-20T16:30:00Z"));
    recordPoll("failed");
    expect(getLastPoll()).toEqual({ at: "2026-10-20T16:30:00.000Z", outcome: "failed" });
  });

  it("is cleared by a reset", () => {
    recordPoll("checked");
    resetNotificationPoller();
    expect(getLastPoll()).toBeNull();
  });
});
