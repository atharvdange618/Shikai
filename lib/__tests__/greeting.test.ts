import { describe, expect, it } from "vitest";

import { getGreeting, msUntilNextGreetingChange } from "@/lib/greeting";

function at(hour: number, minute = 0): Date {
  return new Date(2026, 11, 12, hour, minute, 0, 0);
}

describe("getGreeting", () => {
  it("says good night before 4am", () => {
    expect(getGreeting(at(0))).toBe("Good night");
    expect(getGreeting(at(3, 59))).toBe("Good night");
  });

  it("says good morning from 4am to noon", () => {
    expect(getGreeting(at(4))).toBe("Good morning");
    expect(getGreeting(at(11, 59))).toBe("Good morning");
  });

  it("says good afternoon from noon to 6pm", () => {
    expect(getGreeting(at(12))).toBe("Good afternoon");
    expect(getGreeting(at(17, 59))).toBe("Good afternoon");
  });

  it("says good evening from 6pm, including 8pm", () => {
    expect(getGreeting(at(18))).toBe("Good evening");
    expect(getGreeting(at(20))).toBe("Good evening");
    expect(getGreeting(at(23, 59))).toBe("Good evening");
  });
});

describe("msUntilNextGreetingChange", () => {
  it("points at the next boundary later the same day", () => {
    expect(msUntilNextGreetingChange(at(3))).toBe(60 * 60 * 1000);
    expect(msUntilNextGreetingChange(at(11, 30))).toBe(30 * 60 * 1000);
    expect(msUntilNextGreetingChange(at(17, 30))).toBe(30 * 60 * 1000);
  });

  it("points at 4am the next day once evening has started", () => {
    expect(msUntilNextGreetingChange(at(18))).toBe(10 * 60 * 60 * 1000);
    expect(msUntilNextGreetingChange(at(20))).toBe(8 * 60 * 60 * 1000);
    expect(msUntilNextGreetingChange(at(23))).toBe(5 * 60 * 60 * 1000);
  });

  it("stays positive at an exact boundary", () => {
    expect(msUntilNextGreetingChange(at(4))).toBeGreaterThan(0);
    expect(msUntilNextGreetingChange(at(12))).toBeGreaterThan(0);
  });
});
