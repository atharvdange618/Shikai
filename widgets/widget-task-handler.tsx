import React from "react";

import type { WidgetTaskHandlerProps } from "react-native-android-widget";
import { themes, type ThemeName } from "@/constants/themes";
import { mmkv, THEME_KEY } from "@/lib/mmkv";
import { fetchContributionsForWidget } from "@/lib/widget-data";
import { colorsForTheme } from "@/lib/widget-refresh";
import { ContributionWidget } from "./ContributionWidget";

function getWidgetColors() {
  const stored = mmkv.getString(THEME_KEY);
  const themeName: ThemeName = stored && stored in themes ? (stored as ThemeName) : "dark";
  return colorsForTheme(themeName);
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;

  if (widgetInfo.widgetName !== "ContributionGraph") return;

  switch (props.widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
    case "WIDGET_RESIZED": {
      const data = await fetchContributionsForWidget().catch(() => {
        console.warn("Could not update the contribution widget");
        return null;
      });
      if (!data) return;
      const themeColors = getWidgetColors();

      props.renderWidget(
        <ContributionWidget
          totalContributions={data.totalContributions}
          weeks={data.weeks}
          currentStreak={data.currentStreak}
          longestStreak={data.longestStreak}
          themeColors={themeColors}
          widgetWidth={widgetInfo.width}
          widgetHeight={widgetInfo.height}
        />,
      );
      break;
    }
    case "WIDGET_DELETED":
    case "WIDGET_CLICK":
    default:
      break;
  }
}
