import { describe, expect, it } from "vitest";

import {
  contributionStreaks,
  githubUsername,
  readContributions,
} from "../../site/src/contributions";

describe("the website contribution preview", () => {
  const today = Date.parse("2026-12-03");

  it("accepts public GitHub handles and rejects invalid characters and lengths", () => {
    expect(githubUsername("  @octo-cat  ")).toBe("octo-cat");
    expect(githubUsername("octo--cat")).toBeNull();
    expect(githubUsername("octo/cat")).toBeNull();
    expect(githubUsername("a".repeat(40))).toBeNull();
  });

  it("reads v4 contribution levels and ignores future or invalid entries", () => {
    const { days, yearTotal } = readContributions(
      {
        total: { 2025: 301, 2026: 18 },
        contributions: [
          { date: "2026-12-02", count: 9, level: 4 },
          { date: "2026-12-01", count: 2, level: 2 },
          { date: "2026-12-03", count: 0, level: 0 },
          { date: "2026-12-04", count: 4, level: 1 },
          { date: "2026-02-30", count: 5, level: 3 },
          { date: "2026-11-30", count: 3, level: 7 },
          { date: "2026-11-29", count: 4, level: "2" },
        ],
      },
      today,
    );

    expect(yearTotal).toBe(18);
    expect(days.size).toBe(3);
    expect(days.get("2026-12-02")).toBe(4);
    expect(contributionStreaks(days, today)).toEqual({ current: 2, longest: 2 });
  });

  it("ends a streak across missing days and keeps the best earlier streak", () => {
    const { days, yearTotal } = readContributions(
      {
        contributions: [
          { date: "2026-11-29", count: 2, level: 2 },
          { date: "2026-11-30", count: 1, level: 1 },
          { date: "2026-12-02", count: 4, level: 3 },
        ],
      },
      today,
    );

    expect(yearTotal).toBeUndefined();
    expect(contributionStreaks(days, today)).toEqual({ current: 1, longest: 2 });
    expect(contributionStreaks(days, Date.parse("2026-12-04")).current).toBe(0);
    expect(contributionStreaks(new Map(), today)).toEqual({ current: 0, longest: 0 });
    expect(() => readContributions({}, today)).toThrow("invalid response");
  });

  it("preserves a zero total and omits invalid yearly totals", () => {
    expect(readContributions({ contributions: [], total: { 2026: 0 } }, today).yearTotal).toBe(0);
    expect(
      readContributions({ contributions: [], total: { 2026: "12" } }, today).yearTotal,
    ).toBeUndefined();
  });
});
