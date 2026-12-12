import { describe, expect, it } from "vitest";

import {
  getHealthBadges,
  licenseDisplayName,
} from "@/components/repo/repo-detail/repo-detail-helpers";

function repoWithLicense(license: { spdx_id: string } | null) {
  return {
    license,
    topics: ["github"],
    pushed_at: new Date(Date.now() - 86_400_000).toISOString(),
  };
}

describe("licenseDisplayName", () => {
  it("returns null when GitHub reports no license", () => {
    expect(licenseDisplayName(null)).toBeNull();
  });

  it("calls a NOASSERTION license custom", () => {
    expect(licenseDisplayName({ spdx_id: "NOASSERTION" })).toBe("Custom license");
  });

  it("passes a known SPDX id through", () => {
    expect(licenseDisplayName({ spdx_id: "MIT" })).toBe("MIT");
  });
});

describe("getHealthBadges license badge", () => {
  it("flags a repo with no license at all", () => {
    const badges = getHealthBadges(repoWithLicense(null), "# Readme", false);
    expect(badges.map((badge) => badge.label)).toEqual(["No license"]);
  });

  it("does not flag a custom license as missing", () => {
    const badges = getHealthBadges(repoWithLicense({ spdx_id: "NOASSERTION" }), "# Readme", false);
    expect(badges).toEqual([]);
  });

  it("does not flag a known open source license", () => {
    const badges = getHealthBadges(repoWithLicense({ spdx_id: "MIT" }), "# Readme", false);
    expect(badges).toEqual([]);
  });
});
