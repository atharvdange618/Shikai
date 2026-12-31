import { describe, expect, it } from "vitest";

import {
  MISSING_TOKEN_MESSAGE,
  PAT_PREFIX_MESSAGE,
  patInputError,
  patOwnerMatches,
} from "@/lib/pat-form";

describe("patInputError", () => {
  it("asks for a token when the field is empty", () => {
    expect(patInputError("")).toBe(MISSING_TOKEN_MESSAGE);
    expect(patInputError("   ")).toBe(MISSING_TOKEN_MESSAGE);
  });

  it("rejects a value that is not a PAT prefix", () => {
    expect(patInputError("gho_notapat")).toBe(PAT_PREFIX_MESSAGE);
  });

  it("accepts classic and fine-grained PAT prefixes", () => {
    expect(patInputError("ghp_abcdefghijklmnopqrstuvwxyz")).toBeNull();
    expect(patInputError("  github_pat_abcdefghijklmnopqrstuvwxyz  ")).toBeNull();
  });
});

describe("patOwnerMatches", () => {
  it("compares GitHub logins without case", () => {
    expect(patOwnerMatches("OctoCat", "octocat")).toBe(true);
    expect(patOwnerMatches("octocat", "someone-else")).toBe(false);
  });
});
