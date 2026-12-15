import { describe, expect, it } from "vitest";

import { isFestiveWindow } from "@/lib/festive";

describe("isFestiveWindow", () => {
  it("is true from December 15 to 31 inclusive", () => {
    expect(isFestiveWindow(new Date(2026, 11, 15))).toBe(true);
    expect(isFestiveWindow(new Date(2026, 11, 25))).toBe(true);
    expect(isFestiveWindow(new Date(2026, 11, 31))).toBe(true);
  });

  it("is false before and after the window", () => {
    expect(isFestiveWindow(new Date(2026, 11, 14))).toBe(false);
    expect(isFestiveWindow(new Date(2026, 11, 1))).toBe(false);
    expect(isFestiveWindow(new Date(2027, 0, 1))).toBe(false);
  });

  it("is false outside December in any year", () => {
    expect(isFestiveWindow(new Date(2026, 10, 30))).toBe(false);
    expect(isFestiveWindow(new Date(2025, 11, 24))).toBe(true);
  });
});
