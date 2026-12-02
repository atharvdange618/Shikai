import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("website product tour", () => {
  const home = readFileSync(new URL("../../site/index.html", import.meta.url), "utf8");
  const tour = home.match(/<section id="tour"[\s\S]*?<\/section>/)?.[0] ?? "";
  const features = tour.split('<div class="feat"').slice(1);

  it("shows one screenshot-free preview per feature", () => {
    expect(features).toHaveLength(9);
    for (const feature of features) {
      expect(feature.match(/<div class="preview(?: [^"]+)?">/g)).toHaveLength(1);
    }
    expect(tour).not.toMatch(/<(?:img|picture)\b/i);
    expect(home).not.toContain("/assets/tour/");
  });

  it("gives each feature a distinct tab label and panel ID", () => {
    const panelIds = new Set();
    const labels = new Set();
    for (const feature of features) {
      const panel = feature.match(/id="(tour-[a-z]+)" data-tour-label="([^"]+)"/);
      expect(panel).not.toBeNull();
      panelIds.add(panel?.[1]);
      labels.add(panel?.[2]);
      expect(feature.split(">")[0]).not.toContain("hidden");
    }
    expect(panelIds.size).toBe(9);
    expect(labels.size).toBe(9);
  });

  it("shows pinned repos and activity in Overview and a contribution graph in Home widget", () => {
    const overview = features.find((feature) => />Overview\s*<\/h3>/.test(feature));
    const widget = features.find((feature) => />Home widget\s*<\/h3>/.test(feature));

    expect(overview).toContain(">Pinned<");
    expect(overview).toContain(">Recent Activity<");
    expect(overview).not.toContain('class="graph"');
    expect(widget).toContain('class="graph" id="g-widget"');
  });
});
