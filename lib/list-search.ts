import type { GitHubIssue, GitHubPullRequest } from "@/types/github.types";

export function tokenizeSearchQuery(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function matchesTokens(
  tokens: readonly string[],
  fields: readonly string[],
  number: number,
): boolean {
  const loweredFields = fields.map((field) => field.toLowerCase());
  return tokens.every((token) => {
    const text = token.toLowerCase().replace(/^#/, "");
    if (!text) return true;
    if (/^\d+$/.test(text) && String(number) === text) return true;
    return loweredFields.some((field) => field.includes(text));
  });
}

export function matchesIssueSearch(
  issue: Pick<GitHubIssue, "title" | "number" | "user" | "labels">,
  tokens: readonly string[],
): boolean {
  return matchesTokens(
    tokens,
    [issue.title, issue.user.login, ...issue.labels.map((label) => label.name)],
    issue.number,
  );
}

export function matchesPullRequestSearch(
  pr: Pick<GitHubPullRequest, "title" | "number" | "user" | "labels" | "head" | "base">,
  tokens: readonly string[],
): boolean {
  return matchesTokens(
    tokens,
    [pr.title, pr.user.login, pr.head.ref, pr.base.ref, ...pr.labels.map((label) => label.name)],
    pr.number,
  );
}
