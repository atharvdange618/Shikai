import { describe, expect, it } from "vitest";

import {
  matchesIssueSearch,
  matchesPullRequestSearch,
  tokenizeSearchQuery,
} from "@/lib/list-search";
import type { GitHubLabel, GitHubPullRequest, GitHubUserSummary } from "@/types/github.types";

function user(login: string): GitHubUserSummary {
  return { id: 1, login, avatar_url: "", html_url: "" };
}

function label(name: string): GitHubLabel {
  return { id: 1, name, color: "d73a4a", description: null };
}

function issue(title: string, number: number, login: string, labelNames: string[] = []) {
  return { title, number, user: user(login), labels: labelNames.map(label) };
}

function pullRequest(
  title: string,
  number: number,
  login: string,
  headRef: string,
  baseRef = "main",
  labelNames: string[] = [],
): Pick<GitHubPullRequest, "title" | "number" | "user" | "labels" | "head" | "base"> {
  return {
    title,
    number,
    user: user(login),
    labels: labelNames.map(label),
    head: { ref: headRef, label: headRef, sha: "" },
    base: { ref: baseRef, label: baseRef, sha: "" },
  };
}

describe("tokenizeSearchQuery", () => {
  it("trims, lowercases and splits on whitespace", () => {
    expect(tokenizeSearchQuery("  Auth   Crash\t#98 ")).toEqual(["auth", "crash", "#98"]);
  });

  it("returns no tokens for an empty or blank query", () => {
    expect(tokenizeSearchQuery("")).toEqual([]);
    expect(tokenizeSearchQuery("   ")).toEqual([]);
  });
});

describe("matchesIssueSearch", () => {
  it("matches a case-insensitive substring of the title", () => {
    const item = issue("Session expires while the analysis is running", 139, "atharvdange618");
    expect(matchesIssueSearch(item, ["EXPIRES"])).toBe(true);
    expect(matchesIssueSearch(item, ["timeout"])).toBe(false);
  });

  it("matches the author login", () => {
    const item = issue("Blank dashboard after sign in", 143, "gaurang-at-GitHub");
    expect(matchesIssueSearch(item, ["gaurang"])).toBe(true);
    expect(matchesIssueSearch(item, ["karan"])).toBe(false);
  });

  it("matches a label name", () => {
    const item = issue("Something broke", 7, "atharvdange618", ["bug", "auth"]);
    expect(matchesIssueSearch(item, ["auth"])).toBe(true);
    expect(matchesIssueSearch(item, ["enhancement"])).toBe(false);
  });

  it("matches the issue number exactly, with or without a # prefix", () => {
    const item = issue("Blank dashboard after sign in", 98, "atharvdange618");
    expect(matchesIssueSearch(item, ["98"])).toBe(true);
    expect(matchesIssueSearch(item, ["#98"])).toBe(true);
    expect(matchesIssueSearch(item, ["9"])).toBe(false);
    expect(matchesIssueSearch(item, ["980"])).toBe(false);
  });

  it("requires every word to match, across different fields", () => {
    const item = issue("Auth crashes on sign in", 98, "gaurang-at-GitHub", ["bug"]);
    expect(matchesIssueSearch(item, ["auth", "bug", "gaurang", "98"])).toBe(true);
    expect(matchesIssueSearch(item, ["auth", "timeout"])).toBe(false);
  });

  it("matches everything when there are no tokens", () => {
    const item = issue("Anything", 1, "atharvdange618");
    expect(matchesIssueSearch(item, [])).toBe(true);
    expect(matchesIssueSearch(item, ["#"])).toBe(true);
  });
});

describe("matchesPullRequestSearch", () => {
  it("matches the head and base branch names", () => {
    const item = pullRequest("Load check runs", 129, "atharvdange618", "feat/checks-screen");
    expect(matchesPullRequestSearch(item, ["feat/checks-screen"])).toBe(true);
    expect(matchesPullRequestSearch(item, ["checks-screen"])).toBe(true);
    expect(matchesPullRequestSearch(item, ["main"])).toBe(true);
    expect(matchesPullRequestSearch(item, ["develop"])).toBe(false);
  });

  it("shares the title, author, label and number rules with issues", () => {
    const item = pullRequest("Gate the checks fetch", 98, "gaurang-at-GitHub", "fix/rate", "main", [
      "enhancement",
    ]);
    expect(matchesPullRequestSearch(item, ["gate", "gaurang", "enhancement", "#98"])).toBe(true);
    expect(matchesPullRequestSearch(item, ["gate", "missing"])).toBe(false);
  });
});
