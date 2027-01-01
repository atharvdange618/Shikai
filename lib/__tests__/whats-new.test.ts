import { describe, expect, it } from "vitest";

import {
  WHATS_NEW_ENTRIES,
  type WhatsNewEntry,
  whatsNewDecision,
  whatsNewFor,
  whatsNewKey,
} from "@/lib/whats-new";

const entry: WhatsNewEntry = {
  version: "9.9.9",
  title: "What's new",
  lines: ["One thing changed."],
};

describe("whatsNewFor", () => {
  it("finds the entry for a known version", () => {
    expect(whatsNewFor("1.10.2", null)?.version).toBe("1.10.2");
    expect(whatsNewFor("1.10.3", null)?.otaGroupId).toBe("01a2d2b4-68b0-7ff1-962a-3a08213e64ec");
  });

  it("returns null for a version with no entry", () => {
    expect(whatsNewFor("1.10.1", null)).toBeNull();
    expect(whatsNewFor("9.9.9", "some-update-id")).toBeNull();
  });

  it("names the festive window without promising snow through a single date", () => {
    const play = WHATS_NEW_ENTRIES.find(
      (item) => item.version === "1.10.2" && item.otaGroupId === undefined,
    );
    const copy = play?.lines.join(" ") ?? "";
    expect(copy).toMatch(/December 15 to 31/);
    expect(copy).not.toMatch(/until December 31/);
  });

  it("returns the carried OTA entry for the current version", () => {
    expect(whatsNewFor("1.10.2", null)?.title).toBe("What's new in this update");
    expect(whatsNewFor("1.10.2", "01a2c7bc-c7e7-790a-adf0-52501fe93e19")?.otaGroupId).toBe(
      "01a2c7bc-c7e7-790a-adf0-52501fe93e19",
    );
  });
});

describe("whatsNewKey", () => {
  it("keys version entries by version and OTA entries by group id", () => {
    expect(whatsNewKey(entry)).toBe("9.9.9");
    expect(whatsNewKey({ ...entry, otaGroupId: "group-1" })).toBe("ota:group-1");
  });
});

describe("whatsNewDecision", () => {
  it("shows when the seen marker differs and the user is signed in", () => {
    expect(whatsNewDecision(entry, "9.9.8", true)).toBe("show");
  });

  it("shows for a pre-feature upgrade with no marker but a session", () => {
    expect(whatsNewDecision(entry, null, true)).toBe("show");
  });

  it("seeds silently on a fresh install with no marker and no session", () => {
    expect(whatsNewDecision(entry, null, false)).toBe("seed");
  });

  it("does not show again once the marker matches", () => {
    expect(whatsNewDecision(entry, "9.9.9", true)).toBe("none");
    expect(whatsNewDecision(entry, "9.9.9", false)).toBe("none");
  });

  it("does not show when there is no entry", () => {
    expect(whatsNewDecision(null, null, true)).toBe("none");
  });
});
