import type {
  GitHubCheckConclusion,
  GitHubCheckStatus,
  GitHubNotification,
} from "@/types/github.types";

export type NotificationSubjectType = GitHubNotification["subject"]["type"];

const DOT = "\u00B7";
const ELLIPSIS = "\u2026";
const SNIPPET_MAX_LENGTH = 400;

const TYPE_LABELS: Record<NotificationSubjectType, string> = {
  Issue: "issue",
  PullRequest: "pull request",
  Discussion: "discussion",
  DiscussionComment: "discussion comment",
  CheckRun: "check run",
  Commit: "commit",
  Release: "release",
};

const REASON_LABELS: Record<string, string> = {
  review_requested: "Review requested",
  mention: "Mention",
  assign: "Assigned to you",
  ci_activity: "CI activity",
  subscribed: "Subscribed",
  your_activity: "Your activity",
  team_mention: "Team mention",
  author: "Your pull request",
  invite: "Invitation",
  manual: "Manual",
};

/** Short label for a notification reason, used on the in-app rows. */
export function reasonLabel(reason: string): string {
  const known = REASON_LABELS[reason];
  if (known) return known;
  const words = reason.replace(/_/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Update";
}

/** Lowercase noun for a subject type, used inside headline sentences. */
export function subjectTypeLabel(type: NotificationSubjectType): string {
  return TYPE_LABELS[type] ?? "item";
}

/**
 * Issue, pull request and discussion numbers are the last segment of the
 * subject URL. Other types end in a SHA, a run ID or a comment ID, where a
 * `#` number would mislead.
 */
export function subjectNumberFromUrl(
  url: string | null | undefined,
  type: NotificationSubjectType,
): number | null {
  if (!url || (type !== "Issue" && type !== "PullRequest" && type !== "Discussion")) return null;
  const match = url.match(/\/(\d+)\/?$/);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function refPhrase(typeLabel: string, subjectNumber: number | null): string {
  return subjectNumber === null ? `this ${typeLabel}` : `${typeLabel} #${subjectNumber}`;
}

/** Headline from the reason alone, used when no actor detail was fetched. */
export function reasonHeadline(input: {
  reason: string;
  subjectType: NotificationSubjectType;
  subjectNumber: number | null;
  repoFullName: string;
}): string {
  const label = subjectTypeLabel(input.subjectType);
  const ref = refPhrase(label, input.subjectNumber);

  switch (input.reason) {
    case "review_requested":
      return `Review requested on ${ref}`;
    case "assign":
      return `You were assigned to ${ref}`;
    case "mention":
      return `You were mentioned in ${ref}`;
    case "team_mention":
      return `Your team was mentioned in ${ref}`;
    case "ci_activity":
      return `CI activity on ${ref}`;
    case "author":
      return `New activity on your ${ref}`;
    case "invite":
      return `Collaboration invitation for ${input.repoFullName}`;
    default:
      return `New activity on ${ref}`;
  }
}

/** Headline phrase for a submitted PR review, or null for states with no action worth naming. */
export function reviewActionPhrase(state: string): string | null {
  switch (state) {
    case "APPROVED":
      return "approved your pull request";
    case "CHANGES_REQUESTED":
      return "requested changes on your pull request";
    case "COMMENTED":
      return "commented on your pull request";
    default:
      return null;
  }
}

/** Headline for a check run from its name, status and conclusion. */
export function checkRunHeadline(check: {
  name: string;
  status: GitHubCheckStatus;
  conclusion: GitHubCheckConclusion;
}): string {
  switch (check.conclusion) {
    case "success":
      return `Checks passed: ${check.name}`;
    case "failure":
      return `Checks failed: ${check.name}`;
    case "cancelled":
      return `Checks cancelled: ${check.name}`;
    case "timed_out":
      return `Checks timed out: ${check.name}`;
    case "action_required":
      return `Action needed: ${check.name}`;
    case "neutral":
    case "skipped":
    case "stale":
      return `Checks finished: ${check.name}`;
    case null:
      break;
  }
  switch (check.status) {
    case "in_progress":
      return `Checks running: ${check.name}`;
    case "waiting":
      return `Checks waiting: ${check.name}`;
    default:
      return `Checks queued: ${check.name}`;
  }
}

/**
 * Plain text version of a comment or review body for a notification, or null
 * when nothing readable remains. Markdown links keep their text, code fences
 * keep their code, link reference definitions (such as the Vercel `[vc]:`
 * hash line) and table separator rows drop out, table cells join with
 * spaces, and the result is cut at a word boundary.
 */
export function plainTextSnippet(body: string | null | undefined): string | null {
  if (!body) return null;

  const text = body
    .replace(/^[ \t]{0,3}\[[^\]]+\]:[ \t]*\S+.*$/gm, "")
    .replace(/^```.*$/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<((?:https?:\/\/)[^>\s]+)>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[ \t]{0,3}#{1,6}\s+/gm, "")
    .replace(/^[ \t]{0,3}>[ \t]?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^[ \t]*\|[\s:|-]*\|[ \t]*$/gm, "")
    .replace(/^[ \t]*\|/gm, "")
    .replace(/\|[ \t]*$/gm, "")
    .replace(/\|/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!text) return null;
  if (text.length <= SNIPPET_MAX_LENGTH) return text;

  const cut = text.lastIndexOf(" ", SNIPPET_MAX_LENGTH);
  const end = cut > SNIPPET_MAX_LENGTH / 2 ? cut : SNIPPET_MAX_LENGTH;
  return `${text.slice(0, end).trimEnd()}${ELLIPSIS}`;
}

export interface AlertCopyInput {
  title: string;
  repoFullName: string;
  subjectType: NotificationSubjectType;
  subjectUrl: string | null;
  reason: string;
  /** Actor or check-run headline from enrichment; falls back to the reason. */
  headline?: string | null;
  snippet?: string | null;
}

export interface AlertCopy {
  title: string;
  body: string;
}

/**
 * Shipped notification copy: the action leads, the first body line carries
 * repo, number and subject title for the collapsed view, and the snippet
 * follows for the expanded view.
 */
export function alertCopy(input: AlertCopyInput): AlertCopy {
  const subjectNumber = subjectNumberFromUrl(input.subjectUrl, input.subjectType);
  const title =
    input.headline ??
    reasonHeadline({
      reason: input.reason,
      subjectType: input.subjectType,
      subjectNumber,
      repoFullName: input.repoFullName,
    });
  const firstLine =
    subjectNumber === null
      ? `${input.repoFullName} ${DOT} ${input.title}`
      : `${input.repoFullName} #${subjectNumber} ${DOT} ${input.title}`;

  return {
    title,
    body: input.snippet ? `${firstLine}\n${input.snippet}` : firstLine,
  };
}
