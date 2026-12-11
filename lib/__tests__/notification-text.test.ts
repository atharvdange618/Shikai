import { describe, expect, it } from "vitest";

import {
  alertCopy,
  checkRunHeadline,
  plainTextSnippet,
  reasonHeadline,
  reasonLabel,
  reviewActionPhrase,
  subjectNumberFromUrl,
} from "@/lib/notification-text";

describe("subjectNumberFromUrl", () => {
  it("reads the number for issues, pull requests and discussions", () => {
    expect(subjectNumberFromUrl("https://api.github.com/repos/o/r/pulls/93", "PullRequest")).toBe(
      93,
    );
    expect(subjectNumberFromUrl("https://api.github.com/repos/o/r/issues/78", "Issue")).toBe(78);
    expect(
      subjectNumberFromUrl("https://api.github.com/repos/o/r/discussions/4/", "Discussion"),
    ).toBe(4);
  });

  it("returns null where the last segment is not a visible number", () => {
    expect(subjectNumberFromUrl("https://api.github.com/repos/o/r/commits/abc123", "Commit")).toBe(
      null,
    );
    expect(
      subjectNumberFromUrl("https://api.github.com/repos/o/r/check-runs/555", "CheckRun"),
    ).toBe(null);
    expect(
      subjectNumberFromUrl(
        "https://api.github.com/repos/o/r/issues/comments/7575575567",
        "DiscussionComment",
      ),
    ).toBe(null);
    expect(subjectNumberFromUrl(null, "PullRequest")).toBe(null);
    expect(subjectNumberFromUrl("https://api.github.com/repos/o/r/pulls/", "PullRequest")).toBe(
      null,
    );
  });
});

describe("reasonLabel", () => {
  it("names the reasons the in-app filter already knows", () => {
    expect(reasonLabel("review_requested")).toBe("Review requested");
    expect(reasonLabel("mention")).toBe("Mention");
    expect(reasonLabel("assign")).toBe("Assigned to you");
    expect(reasonLabel("ci_activity")).toBe("CI activity");
    expect(reasonLabel("author")).toBe("Your pull request");
  });

  it("prettifies an unknown reason instead of dropping it", () => {
    expect(reasonLabel("state_change")).toBe("State change");
    expect(reasonLabel("")).toBe("Update");
  });
});

describe("reasonHeadline", () => {
  const pr = { subjectType: "PullRequest" as const, subjectNumber: 93, repoFullName: "o/r" };

  it("phrases each reason with the subject number", () => {
    expect(reasonHeadline({ ...pr, reason: "review_requested" })).toBe(
      "Review requested on pull request #93",
    );
    expect(reasonHeadline({ ...pr, reason: "assign" })).toBe(
      "You were assigned to pull request #93",
    );
    expect(reasonHeadline({ ...pr, reason: "mention" })).toBe(
      "You were mentioned in pull request #93",
    );
    expect(reasonHeadline({ ...pr, reason: "team_mention" })).toBe(
      "Your team was mentioned in pull request #93",
    );
    expect(reasonHeadline({ ...pr, reason: "author" })).toBe(
      "New activity on your pull request #93",
    );
    expect(reasonHeadline({ ...pr, reason: "subscribed" })).toBe(
      "New activity on pull request #93",
    );
  });

  it("falls back to a bare type noun without a number", () => {
    expect(
      reasonHeadline({
        reason: "review_requested",
        subjectType: "PullRequest",
        subjectNumber: null,
        repoFullName: "o/r",
      }),
    ).toBe("Review requested on this pull request");
  });

  it("names the repo for invitations", () => {
    expect(reasonHeadline({ ...pr, reason: "invite" })).toBe("Collaboration invitation for o/r");
  });
});

describe("reviewActionPhrase", () => {
  it("maps submitted review states to actions", () => {
    expect(reviewActionPhrase("APPROVED")).toBe("approved your pull request");
    expect(reviewActionPhrase("CHANGES_REQUESTED")).toBe("requested changes on your pull request");
    expect(reviewActionPhrase("COMMENTED")).toBe("commented on your pull request");
  });

  it("returns null for states with nothing to announce", () => {
    expect(reviewActionPhrase("DISMISSED")).toBe(null);
    expect(reviewActionPhrase("PENDING")).toBe(null);
  });
});

describe("checkRunHeadline", () => {
  it("leads with the outcome when the run finished", () => {
    expect(checkRunHeadline({ name: "build", status: "completed", conclusion: "success" })).toBe(
      "Checks passed: build",
    );
    expect(checkRunHeadline({ name: "build", status: "completed", conclusion: "failure" })).toBe(
      "Checks failed: build",
    );
    expect(
      checkRunHeadline({ name: "build", status: "completed", conclusion: "action_required" }),
    ).toBe("Action needed: build");
  });

  it("leads with the status while the run is still going", () => {
    expect(checkRunHeadline({ name: "build", status: "in_progress", conclusion: null })).toBe(
      "Checks running: build",
    );
    expect(checkRunHeadline({ name: "build", status: "queued", conclusion: null })).toBe(
      "Checks queued: build",
    );
  });
});

describe("plainTextSnippet", () => {
  it("keeps a plain review body intact", () => {
    expect(plainTextSnippet("Re-reviewed 3318190 and the merge. Removed ids now drop.")).toBe(
      "Re-reviewed 3318190 and the merge. Removed ids now drop.",
    );
  });

  it("strips markdown noise but keeps the words", () => {
    const body = [
      "## Findings",
      "",
      "**Major:** [the route](https://example.com/x) drops `ids`, see <https://example.com/y>.",
      "",
      "```ts",
      'const x = "kept";',
      "```",
      "",
      "> quoted line",
      "- first point",
    ].join("\n");

    expect(plainTextSnippet(body)).toBe(
      'Findings\n\nMajor: the route drops ids, see https://example.com/y.\n\nconst x = "kept";\n\nquoted line\nfirst point',
    );
  });

  it("drops the Vercel link reference line and flattens its table", () => {
    const body = [
      "[vc]: #Flz+HgulPToFukDXeacqZY4P1yD46j6fhB6cTHTb4vl=:eyJpc01vbm9yZXBvIjp0cnVl",
      "The latest updates on your projects. Learn more about [Vercel for GitHub](https://vercel.link/github-learn-more).",
      "",
      "| Project | Deployment | Actions | Updated |",
      "| :--- | :----- | :------ | :------ |",
      '|<a href="https://vercel.com/x"><sup><img src="https://vercel.com/avatar?s=32" /></sup></a> [audience-signal](https://vercel.com/x) | ![Ready](https://vercel.com/ready.svg) [Ready](https://vercel.com/y) | [Preview](https://preview.example.com) | <relative-time datetime="2026-12-10T11:48:56.012Z">Dec 10, 2026 11:48am UTC</relative-time>|',
    ].join("\n");

    const snippet = plainTextSnippet(body);
    expect(snippet).not.toBe(null);
    expect(snippet!.startsWith("The latest updates on your projects.")).toBe(true);
    expect(snippet).not.toContain("[vc]");
    expect(snippet).not.toContain("eyJpc01v");
    expect(snippet).not.toContain("|");
    expect(snippet).toContain("audience-signal Ready Ready Preview");
    expect(snippet).toContain("Dec 10, 2026 11:48am UTC");
  });

  it("returns null when only a link reference definition remains", () => {
    expect(plainTextSnippet("[vc]: #r9CS3oKe4ZWSfnvOjEWS0e8")).toBe(null);
  });

  it("returns null for empty or markup-only bodies", () => {
    expect(plainTextSnippet(null)).toBe(null);
    expect(plainTextSnippet("")).toBe(null);
    expect(plainTextSnippet("** **")).toBe(null);
    expect(plainTextSnippet("   \n\n  ")).toBe(null);
  });

  it("cuts long bodies at a word boundary with an ellipsis", () => {
    const body = Array.from({ length: 100 }, () => "word").join(" ");
    const snippet = plainTextSnippet(body);
    expect(snippet).not.toBe(null);
    expect(snippet!.length).toBeLessThanOrEqual(401);
    expect(snippet!.endsWith("\u2026")).toBe(true);
    expect(snippet!.endsWith("word\u2026")).toBe(true);
  });
});

describe("alertCopy", () => {
  const base = {
    title: "fix(db): tombstone removed comments",
    repoFullName: "atharvdange618/AudienceSignal",
    subjectType: "PullRequest" as const,
    subjectUrl: "https://api.github.com/repos/atharvdange618/AudienceSignal/pulls/93",
    reason: "author",
  };

  it("leads with the enriched headline and puts the snippet in the body", () => {
    expect(
      alertCopy({
        ...base,
        headline: "@gaurang-at-GitHub approved your pull request",
        snippet: "Re-reviewed 3318190 and the merge.",
      }),
    ).toEqual({
      title: "@gaurang-at-GitHub approved your pull request",
      body: "atharvdange618/AudienceSignal #93 \u00B7 fix(db): tombstone removed comments\nRe-reviewed 3318190 and the merge.",
    });
  });

  it("falls back to the reason headline without enrichment", () => {
    expect(alertCopy({ ...base, reason: "review_requested" })).toEqual({
      title: "Review requested on pull request #93",
      body: "atharvdange618/AudienceSignal #93 \u00B7 fix(db): tombstone removed comments",
    });
  });

  it("drops the number segment when the subject has none", () => {
    expect(
      alertCopy({
        title: "v1.10.0",
        repoFullName: "o/r",
        subjectType: "Release",
        subjectUrl: "https://api.github.com/repos/o/r/releases/42",
        reason: "subscribed",
      }).body,
    ).toBe("o/r \u00B7 v1.10.0");
  });
});
