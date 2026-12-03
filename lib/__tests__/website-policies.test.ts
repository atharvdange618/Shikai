import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { renderPolicy } from "../../site/policies.mjs";

describe("website policies", () => {
  it.each([
    ["privacy-policy.md", "Privacy Policy"],
    ["terms-of-service.md", "Terms of Service"],
  ])("renders the store's %s as legal HTML", (file, title) => {
    const source = readFileSync(new URL(`../../store/${file}`, import.meta.url), "utf8");
    const { heading, contents, body } = renderPolicy(source);
    const date = /^\*\*Last updated:\*\* (.+)$/m.exec(source)?.[1];

    expect(date).toBeDefined();
    expect(heading).toContain(`<h1>${title}</h1>`);
    expect(heading).toContain(`Last updated: ${date}</p>`);

    const links = Array.from(source.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g));
    expect(links.length).toBeGreaterThan(0);
    for (const [, text, href] of links) {
      expect(body).toContain(`href="${href}">${text}</a>`);
    }

    const sections = Array.from(body.matchAll(/<h2 id="([^"]+)">/g), ([, id]) => id);
    const anchors = Array.from(contents.matchAll(/href="#([^"]+)"/g), ([, id]) => id);
    expect(sections.length).toBeGreaterThan(0);
    expect(anchors).toEqual(sections);
  });

  it("fails the build when the policy header or sections are missing", () => {
    expect(() => renderPolicy("# Privacy Policy - Shikai")).toThrow(
      /missing its title, date, or body/,
    );
    expect(() =>
      renderPolicy("# Privacy Policy - Shikai\n\n**Last updated:** Today\n\nText."),
    ).toThrow(/needs at least one section/);
  });

  it("keeps the published privacy anchors", () => {
    const home = readFileSync(new URL("../../site/index.html", import.meta.url), "utf8");
    const privacy = readFileSync(new URL("../../store/privacy-policy.md", import.meta.url), "utf8");
    const { body } = renderPolicy(privacy);
    expect(home).toContain('href="/privacy/#website-preview"');
    expect(body).toContain('id="website-preview"');
    expect(body).toContain('id="childrens-privacy"');
  });

  it("serves Delete Data with local section anchors and the canonical privacy link", () => {
    const page = readFileSync(
      new URL("../../site/delete-data/index.html", import.meta.url),
      "utf8",
    );
    const sections = Array.from(page.matchAll(/<h2 id="([^"]+)">/g), ([, id]) => id);
    const anchors = Array.from(page.matchAll(/href="#([^"]+)"/g), ([, id]) => id);
    expect(anchors).toEqual(sections);
    expect(sections).toContain("how-to-delete-your-data");
    expect(sections).toContain("data-retention");
    expect(page).toContain('href="/privacy/">privacy policy</a>');
  });
});
