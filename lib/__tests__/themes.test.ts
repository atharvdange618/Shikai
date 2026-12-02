import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { themes } from "@/constants/themes";

it("uses the GitHub Dark contribution palette", () => {
  expect(themes.dark.colors).toMatchObject({
    contributeEmpty: "#161B22",
    contributeL1: "#003820",
    contributeL2: "#00602D",
    contributeL3: "#10983D",
    contributeL4: "#27D545",
  });
});

it("uses the Dracula palette with a distinct backdrop for empty contribution cells", () => {
  expect(themes.dracula.colors).toMatchObject({
    background: "#181818",
    contributeEmpty: "#282A36",
    contributeL1: "#44475A",
    contributeL2: "#6272A4",
    contributeL3: "#BD93F9",
    contributeL4: "#FF79C6",
  });
});

it("keeps the website Dracula palette in sync with the app", () => {
  const css = readFileSync(new URL("../../site/styles.css", import.meta.url), "utf8");
  const block = css.match(/\[data-theme="dracula"\]\s*\{([^}]+)\}/)?.[1] ?? "";
  const palette = Object.fromEntries(
    Array.from(block.matchAll(/--([\w-]+):\s*(#[\da-f]+);/gi), ([, name, color]) => [
      name,
      color.toUpperCase(),
    ]),
  );
  const { colors } = themes.dracula;

  expect(palette).toMatchObject({
    bg: colors.background,
    bg2: colors.surface,
    fg: colors.textPrimary,
    mute: colors.textSecondary,
    dim: colors.textMuted,
    line: colors.border,
    acc: colors.accent,
    onacc: colors.textOnAccent,
    ok: colors.success,
    del: colors.danger,
    c0: colors.contributeEmpty,
    c1: colors.contributeL1,
    c2: colors.contributeL2,
    c3: colors.contributeL3,
    c4: colors.contributeL4,
  });
});
