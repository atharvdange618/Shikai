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
