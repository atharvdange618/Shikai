import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  fetchPATOwner: vi.fn(),
  savePAT: vi.fn(),
}));

vi.mock("@/lib/github-rest", () => ({ fetchPATOwner: m.fetchPATOwner }));
vi.mock("@/lib/secure-storage", () => ({ savePAT: m.savePAT }));

import { PAT_INVALID_MESSAGE, PAT_OWNER_MESSAGE } from "@/lib/pat-form";
import { PatSaveError, saveOwnedPAT } from "@/lib/save-pat";

describe("saveOwnedPAT", () => {
  beforeEach(() => {
    m.fetchPATOwner.mockReset();
    m.savePAT.mockReset().mockResolvedValue(undefined);
  });

  it("does not call GitHub when the field is empty", async () => {
    await expect(saveOwnedPAT("   ", "octocat")).rejects.toBeInstanceOf(PatSaveError);
    expect(m.fetchPATOwner).not.toHaveBeenCalled();
    expect(m.savePAT).not.toHaveBeenCalled();
  });

  it("stores a PAT that belongs to the signed-in account", async () => {
    m.fetchPATOwner.mockResolvedValue("OctoCat");
    await expect(saveOwnedPAT("  ghp_abcdefghijklmnopqrstuvwxyz  ", "octocat")).resolves.toBe(
      "ghp_abcdefghijklmnopqrstuvwxyz",
    );
    expect(m.savePAT).toHaveBeenCalledWith("ghp_abcdefghijklmnopqrstuvwxyz");
  });

  it("keeps the previous token when GitHub rejects the new one", async () => {
    m.fetchPATOwner.mockRejectedValue(new Error("Bad credentials"));
    await expect(saveOwnedPAT("ghp_abcdefghijklmnopqrstuvwxyz", "octocat")).rejects.toEqual(
      new PatSaveError(PAT_INVALID_MESSAGE),
    );
    expect(m.savePAT).not.toHaveBeenCalled();
  });

  it("refuses a PAT from a different GitHub account", async () => {
    m.fetchPATOwner.mockResolvedValue("someone-else");
    await expect(saveOwnedPAT("ghp_abcdefghijklmnopqrstuvwxyz", "octocat")).rejects.toEqual(
      new PatSaveError(PAT_OWNER_MESSAGE),
    );
    expect(m.savePAT).not.toHaveBeenCalled();
  });
});
