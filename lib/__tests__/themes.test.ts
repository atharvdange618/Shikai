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

function contrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const channels = [1, 3, 5].map((index) => {
      const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function blend(foreground: string, alpha: number, background: string): string {
  const channel = (hex: string, index: number) => Number.parseInt(hex.slice(index, index + 2), 16);
  const mixed = [1, 3, 5].map((index) =>
    Math.round(alpha * channel(foreground, index) + (1 - alpha) * channel(background, index)),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

it("keeps notification filter badge counts readable in every theme", () => {
  for (const theme of Object.values(themes)) {
    const { colors } = theme;
    expect(contrastRatio(colors.textPrimary, colors.surfaceInset)).toBeGreaterThanOrEqual(4.5);
    const activeBackground = theme.isDark
      ? blend("#FFFFFF", 0.25, colors.accent)
      : blend("#000000", 0.15, colors.accent);
    const activeForeground = theme.isDark ? colors.background : "#FFFFFF";
    expect(contrastRatio(activeForeground, activeBackground)).toBeGreaterThanOrEqual(4.5);
  }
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
