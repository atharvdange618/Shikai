const SNOWFALL_START_DAY = 15;
const SNOWFALL_END_DAY = 31;

/** True from December 15 to 31 inclusive, the window when festive snowfall can show. */
export function isFestiveWindow(date: Date = new Date()): boolean {
  return (
    date.getMonth() === 11 &&
    date.getDate() >= SNOWFALL_START_DAY &&
    date.getDate() <= SNOWFALL_END_DAY
  );
}

/** Snow colour for the current theme: the theme text colour on dark themes, the theme red on light themes so falling snow stays visible against a light background. */
export function snowColorForTheme(
  isDark: boolean,
  colors: { textPrimary: string; danger: string },
): string {
  return isDark ? colors.textPrimary : colors.danger;
}
