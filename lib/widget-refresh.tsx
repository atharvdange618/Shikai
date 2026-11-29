import React from "react";

import { getWidgetInfo, requestWidgetUpdate } from "react-native-android-widget";
import { themes, type ThemeName } from "../constants/themes";
import { ContributionWidget, type WidgetThemeColors } from "../widgets/ContributionWidget";
import { fetchContributionsForWidget } from "./widget-data";

export function colorsForTheme(themeName: ThemeName): WidgetThemeColors {
  const { colors: c } = themes[themeName];
  return {
    bg: c.surface as `#${string}`,
    text: c.textPrimary as `#${string}`,
    muted: c.textMuted as `#${string}`,
    empty: c.contributeEmpty as `#${string}`,
    l1: c.contributeL1 as `#${string}`,
    l2: c.contributeL2 as `#${string}`,
    l3: c.contributeL3 as `#${string}`,
    l4: c.contributeL4 as `#${string}`,
  };
}

/**
 * Fetch contribution data before handing a synchronous renderer to the widget library.
 */
export async function refreshContributionWidget(themeName?: ThemeName): Promise<void> {
  if ((await getWidgetInfo("ContributionGraph")).length === 0) return;
  const themeColors = themeName ? colorsForTheme(themeName) : undefined;
  const data = await fetchContributionsForWidget();
  if (!data) return;

  await requestWidgetUpdate({
    widgetName: "ContributionGraph",
    widgetNotFound: () => {},
    renderWidget: (widgetInfo) => (
      <ContributionWidget
        totalContributions={data.totalContributions}
        weeks={data.weeks}
        currentStreak={data.currentStreak}
        longestStreak={data.longestStreak}
        themeColors={themeColors}
        widgetWidth={widgetInfo.width}
        widgetHeight={widgetInfo.height}
      />
    ),
  });
}
