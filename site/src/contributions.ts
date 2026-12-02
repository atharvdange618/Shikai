export const dayMs = 86_400_000;

export function githubUsername(input: string) {
  const name = input.trim().replace(/^@/, "");
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name) ? name : null;
}

export function dateKey(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

export function readContributions(payload: unknown, today: number) {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("contributions" in payload) ||
    !Array.isArray(payload.contributions)
  ) {
    throw new Error("The contribution service returned an invalid response.");
  }

  const entries: unknown[] = payload.contributions;
  const days = new Map<string, number>();
  for (const entry of entries) {
    if (
      !entry ||
      typeof entry !== "object" ||
      !("date" in entry) ||
      typeof entry.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)
    ) {
      continue;
    }
    const time = Date.parse(entry.date);
    if (!Number.isFinite(time) || time > today || dateKey(time) !== entry.date) continue;

    if (!("level" in entry) || typeof entry.level !== "number") continue;
    const { level } = entry;
    if (!Number.isInteger(level) || level < 0 || level > 4) continue;
    days.set(entry.date, level);
  }
  let yearTotal: number | undefined;
  if ("total" in payload && payload.total && typeof payload.total === "object") {
    const year = String(new Date(today).getUTCFullYear());
    const total: unknown = Reflect.get(payload.total, year);
    if (typeof total === "number" && Number.isSafeInteger(total) && total >= 0) {
      yearTotal = total;
    }
  }
  return { days, yearTotal };
}

export function contributionStreaks(days: ReadonlyMap<string, number>, today: number) {
  const dates = [...days.keys()].sort();
  let previous = -Infinity;
  let run = 0;
  let longest = 0;
  for (const date of dates) {
    const time = Date.parse(date);
    if ((days.get(date) ?? 0) > 0) {
      run = time - previous === dayMs ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = time;
    }
  }

  return { current: previous >= today - dayMs ? run : 0, longest };
}
