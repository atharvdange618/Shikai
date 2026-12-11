import { GitHubApiError, isRateLimited } from "@/lib/axios";
import {
  fetchNotificationCheckRun,
  fetchNotificationComment,
  fetchParticipatingNotifications,
  fetchPATOwner,
  fetchPullRequestCommits,
  fetchPullRequestReviews,
} from "@/lib/github-rest";
import { mmkv } from "@/lib/mmkv";
import {
  checkRunHeadline,
  plainTextSnippet,
  reviewActionPhrase,
  subjectNumberFromUrl,
  subjectTypeLabel,
} from "@/lib/notification-text";
import { getStoredPAT } from "@/lib/secure-storage";
import type { GitHubNotification, GitHubReview } from "@/types/github.types";

/** Alerts posted per poll; anything past this becomes an "and N more" count. */
export const MAX_ALERTS = 3;

const MARKER_KEY = "notification-alerts.marker";
const ETAG_KEY = "notification-alerts.etag";
const LAST_POLL_KEY = "notification-alerts.last-poll";
const EPOCH = "1970-01-01T00:00:00Z";
const LEGACY_DEVICE_TIME = /(\.\d{3})Z$/;
const READ_ON_DELIVERY_MS = 2 * 60_000;

export interface NotificationAlert {
  threadId: string;
  title: string;
  repoFullName: string;
  subjectType: GitHubNotification["subject"]["type"];
  /** API URL of the issue/PR/etc.; null for some types (e.g. CheckRun). */
  subjectUrl: string | null;
  reason: string;
  subjectNumber: number | null;
  updatedAt: string;
  latestCommentUrl: string | null;
  /** Actor or check-run headline from enrichment; null when unfetched or failed. */
  headline: string | null;
  /** Plain-text snippet of the latest comment or review body, when fetched. */
  snippet: string | null;
}

export type PollResult =
  | { kind: "no-pat" }
  | { kind: "unauthorized" }
  | { kind: "not-modified" }
  /** First run: marker recorded, nothing posted, so the backlog stays quiet. */
  | { kind: "seeded" }
  /** `alerts` is empty when the list changed but nothing is newer than the marker. */
  | { kind: "checked"; alerts: NotificationAlert[]; overflow: number };

function isUnseen(n: GitHubNotification): boolean {
  if (n.unread) return true;
  if (!n.last_read_at) return false;
  const gap = Date.parse(n.last_read_at) - Date.parse(n.updated_at);
  return gap >= 0 && gap < READ_ON_DELIVERY_MS;
}

/**
 * Picks unseen threads (see isUnseen) updated after `marker`, newest first,
 * capped at MAX_ALERTS. `nextMarker` is the newest `updated_at` seen, never
 * older than the current marker.
 */
export function planAlerts(
  notifications: GitHubNotification[],
  marker: string,
): { alerts: NotificationAlert[]; overflow: number; nextMarker: string } {
  const markerTime = Date.parse(marker);
  const fresh = notifications
    .filter((n) => isUnseen(n) && Date.parse(n.updated_at) > markerTime)
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));

  const nextMarker = notifications.reduce(
    (latest, n) => (Date.parse(n.updated_at) > Date.parse(latest) ? n.updated_at : latest),
    marker,
  );

  return {
    alerts: fresh.slice(0, MAX_ALERTS).map(toAlert),
    overflow: Math.max(0, fresh.length - MAX_ALERTS),
    nextMarker,
  };
}

function toAlert(n: GitHubNotification): NotificationAlert {
  return {
    threadId: n.id,
    title: n.subject.title,
    repoFullName: n.repository.full_name,
    subjectType: n.subject.type,
    subjectUrl: n.subject.url,
    reason: n.reason,
    subjectNumber: subjectNumberFromUrl(n.subject.url, n.subject.type),
    updatedAt: n.updated_at,
    latestCommentUrl: n.subject.latest_comment_url,
    headline: null,
    snippet: null,
  };
}

/** Headline phrase for a fetched comment, keyed by why the thread notified. */
function commentHeadline(alert: NotificationAlert, login: string): string {
  const label = subjectTypeLabel(alert.subjectType);
  if (alert.reason === "your_activity") return `You commented on this ${label}`;
  if (alert.reason === "mention") return `@${login} mentioned you in this ${label}`;
  if (alert.reason === "team_mention") return `@${login} mentioned your team in this ${label}`;
  const poss = alert.reason === "author" ? "your" : "this";
  return `@${login} commented on ${poss} ${label}`;
}

/**
 * Fills in headline and snippet for one alert with a single extra fetch.
 * Every failure returns the alert unchanged, so a flaky enrichment call
 * costs the detail, never the alert itself. Returns null when the fetched
 * activity is the account owner's own, so the user is never alerted about
 * their own comment, review or push as if it were news.
 */
async function enrichAlert(
  alert: NotificationAlert,
  pat: string,
  since: string,
  me: string | null,
): Promise<NotificationAlert | null> {
  try {
    if (alert.subjectType === "CheckRun" && alert.subjectUrl) {
      const run = await fetchNotificationCheckRun(pat, alert.subjectUrl);
      if (!run) return alert;
      return { ...alert, headline: checkRunHeadline(run) };
    }

    if (alert.latestCommentUrl && /\/comments\/\d+$/.test(alert.latestCommentUrl)) {
      const comment = await fetchNotificationComment(pat, alert.latestCommentUrl);
      if (!comment?.user?.login) return alert;
      if (me && comment.user.login === me) return null;
      return {
        ...alert,
        headline: commentHeadline(alert, comment.user.login),
        snippet: plainTextSnippet(comment.body),
      };
    }

    if (alert.subjectType === "PullRequest" && alert.subjectNumber !== null) {
      const [owner, repo] = alert.repoFullName.split("/");
      if (!owner || !repo) return alert;
      const { reviews } = await fetchPullRequestReviews(owner, repo, alert.subjectNumber, 1, pat);
      const sinceTime = Date.parse(since);
      const updatedTime = Date.parse(alert.updatedAt);
      const latest = reviews.reduce<GitHubReview | null>((best, review) => {
        if (!review.submitted_at || !reviewActionPhrase(review.state)) return best;
        const at = Date.parse(review.submitted_at);
        if (at <= sinceTime || at > updatedTime) return best;
        return !best || at > Date.parse(best.submitted_at ?? "") ? review : best;
      }, null);
      const phrase = latest ? reviewActionPhrase(latest.state) : null;
      if (latest && phrase) {
        if (me && latest.user.login === me) return null;
        return {
          ...alert,
          headline: `@${latest.user.login} ${phrase}`,
          snippet: plainTextSnippet(latest.body),
        };
      }

      const { commits } = await fetchPullRequestCommits(owner, repo, alert.subjectNumber, 1, pat);
      const latestCommit = commits[commits.length - 1];
      if (!latestCommit) return alert;
      if (Date.parse(latestCommit.commit.author.date) <= sinceTime) return alert;
      const login = latestCommit.author?.login ?? null;
      if (login && me && login === me) return null;
      return {
        ...alert,
        headline: `@${login ?? latestCommit.commit.author.name} pushed to this pull request`,
        snippet: plainTextSnippet(latestCommit.commit.message),
      };
    }

    return alert;
  } catch {
    return alert;
  }
}

/**
 * Enriches alerts in parallel, capped by the plan at MAX_ALERTS. Skipped
 * entirely while GitHub reports the rate limit exhausted: the alerts still
 * post with reason headlines.
 */
async function enrichAlerts(
  alerts: NotificationAlert[],
  pat: string,
  since: string,
): Promise<NotificationAlert[]> {
  if (alerts.length === 0 || isRateLimited()) return alerts;
  const me = await fetchPATOwner(pat).catch(() => null);
  const enriched = await Promise.all(alerts.map((alert) => enrichAlert(alert, pat, since, me)));
  return enriched.filter((alert): alert is NotificationAlert => alert !== null);
}

/**
 * One background poll. Reads the PAT and the stored marker, asks GitHub for
 * participating threads, and returns what to alert on. Posting the alerts is
 * the caller's job, which keeps expo-notifications out of this module.
 * Errors other than 401 are thrown so the task can report a failure.
 */
export async function pollNotifications(): Promise<PollResult> {
  const pat = await getStoredPAT();
  if (!pat) return { kind: "no-pat" };

  const marker = mmkv.getString(MARKER_KEY) ?? null;
  const etag = marker ? (mmkv.getString(ETAG_KEY) ?? null) : null;

  let result;
  try {
    result = await fetchParticipatingNotifications(pat, etag);
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 401) {
      return { kind: "unauthorized" };
    }
    throw error;
  }

  if (!result.modified) return { kind: "not-modified" };
  if (result.etag) mmkv.set(ETAG_KEY, result.etag);

  const baseline = marker && !LEGACY_DEVICE_TIME.test(marker) ? marker : EPOCH;
  const { alerts, overflow, nextMarker } = planAlerts(result.notifications, baseline);
  const enriched = marker ? await enrichAlerts(alerts, pat, baseline) : alerts;
  mmkv.set(MARKER_KEY, nextMarker.replace(LEGACY_DEVICE_TIME, "$1+00:00"));
  if (!marker) return { kind: "seeded" };
  return { kind: "checked", alerts: enriched, overflow };
}

export interface LastPoll {
  at: string;
  outcome: PollResult["kind"] | "failed";
}

/**
 * Saved after every background run so Settings can show when alerts last
 * checked. Release builds log nothing, so this is the only trace a poll ran.
 */
export function recordPoll(outcome: LastPoll["outcome"]): void {
  const lastPoll: LastPoll = { at: new Date().toISOString(), outcome };
  mmkv.set(LAST_POLL_KEY, JSON.stringify(lastPoll));
}

export function getLastPoll(): LastPoll | null {
  const raw = mmkv.getString(LAST_POLL_KEY);
  return raw ? (JSON.parse(raw) as LastPoll) : null;
}

/** Forget the marker so turning alerts back on starts fresh, not with a backlog. */
export function resetNotificationPoller(): void {
  mmkv.remove(MARKER_KEY);
  mmkv.remove(ETAG_KEY);
  mmkv.remove(LAST_POLL_KEY);
}
