/**
 * One entry per release worth announcing. The version entry covers Play Store
 * builds. An OTA entry also needs its update group id, which is only known
 * after that update publishes, so a later update carries the entry for the
 * previous one.
 */
export interface WhatsNewEntry {
  version: string;
  otaGroupId?: string;
  title: string;
  lines: string[];
}

export const WHATS_NEW_ENTRIES: WhatsNewEntry[] = [
  {
    version: "1.10.2",
    title: "What's new in Shikai 1.10.2",
    lines: [
      "• The app icon wears a Santa hat for Christmas, and so does your profile picture.",
      "• Snowfall from the recent update runs until December 31. It piles up on the tab bar, then clears and starts again. Turn it off in Settings, Appearance.",
    ],
  },
];

export function whatsNewKey(entry: WhatsNewEntry): string {
  return entry.otaGroupId ? `ota:${entry.otaGroupId}` : entry.version;
}

export function whatsNewFor(version: string, updateId: string | null): WhatsNewEntry | null {
  return (
    WHATS_NEW_ENTRIES.find(
      (entry) =>
        entry.version === version ||
        (entry.otaGroupId !== undefined && entry.otaGroupId === updateId),
    ) ?? null
  );
}

export type WhatsNewDecision = "show" | "seed" | "none";

/**
 * Show once per entry. A fresh install has no seen marker and no session yet,
 * so it seeds the marker silently and never sees the modal. An existing user
 * upgrading past this feature has no marker either, but has a session, and
 * does see it.
 */
export function whatsNewDecision(
  entry: WhatsNewEntry | null,
  seenKey: string | null,
  signedIn: boolean,
): WhatsNewDecision {
  if (!entry) return "none";
  if (seenKey === whatsNewKey(entry)) return "none";
  if (seenKey === null && !signedIn) return "seed";
  return "show";
}
