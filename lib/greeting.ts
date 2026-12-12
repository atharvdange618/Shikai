const GREETING_BOUNDARY_HOURS = [4, 12, 18] as const;

/** Time-of-day greeting for the Overview header. */
export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 4) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Milliseconds from `date` until the greeting next changes at 04:00, 12:00 or 18:00. */
export function msUntilNextGreetingChange(date: Date = new Date()): number {
  const next = new Date(date);
  next.setMinutes(0, 0, 0);
  const boundary = GREETING_BOUNDARY_HOURS.find((hour) => hour > date.getHours());
  if (boundary === undefined) {
    next.setHours(4);
    next.setDate(next.getDate() + 1);
  } else {
    next.setHours(boundary);
  }
  return next.getTime() - date.getTime();
}
