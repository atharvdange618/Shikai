import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { themes } from "@/constants/themes";

const themeSource = readFileSync(new URL("../../constants/theme.ts", import.meta.url), "utf8");

it("keeps spacing, radius, type, and icon tokens on the 4-point scale", () => {
  expect(themeSource).toMatch(/xs: 4/);
  expect(themeSource).toMatch(/sm: 8/);
  expect(themeSource).toMatch(/md: 12/);
  expect(themeSource).toMatch(/lg: 16/);
  expect(themeSource).toMatch(/xl: 24/);
  expect(themeSource).toMatch(/xxl: 32/);
  expect(themeSource).toMatch(/"3xl": 48/);
  expect(themeSource).toMatch(/sm: 8,\n  md: 12,\n  lg: 16,\n  xl: 24/);
  expect(themeSource).toMatch(/display: 36/);
  expect(themeSource).toMatch(/heading: 28/);
  expect(themeSource).toMatch(/caption: 16/);
  expect(themeSource).toMatch(/xs: 12,\n  sm: 16,\n  md: 20,\n  lg: 24/);
  expect(themeSource).toMatch(/height: 44/);
  expect(themeSource).toMatch(/pressedOpacity: 0.72/);
  expect(themeSource).toMatch(/tabBarHeight: 64/);
});

it("gives light cards a distinct surface from the page background", () => {
  expect(themes.light.colors.surface).toBe("#FFFFFF");
  expect(themes.light.colors.tabBarBackground).toBe("#FFFFFF");
  expect(themes.light.colors.surface).not.toBe(themes.light.colors.background);
});
