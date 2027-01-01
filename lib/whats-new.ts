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
    version: "1.10.3",
    otaGroupId: "01a2d2b4-68b0-7ff1-962a-3a08213e64ec",
    title: "What's new in this update",
    lines: [
      "• The sign-in screen explains the Gists permission. Shikai never writes to your gists.",
    ],
  },
  {
    version: "1.10.3",
    title: "What's new in Shikai 1.10.3",
    lines: [
      "• The launcher icon is the normal Shikai mark again.",
      "• Snowfall and Santa hats are gone.",
      "• Settings can rotate an access token without removing the old one first.",
      "• About links Terms of Service next to Privacy Policy.",
    ],
  },
  {
    version: "1.10.2",
    otaGroupId: "01a2c7bc-c7e7-790a-adf0-52501fe93e19",
    title: "What's new in this update",
    lines: [
      "• Lists, cards, and repo screens share the same spacing, type, and icon sizes.",
      "• Light theme cards sit on a white surface, and Search uses the same search field as the rest of the app.",
    ],
  },
  {
    version: "1.10.2",
    title: "What's new in Shikai 1.10.2",
    lines: [
      "• The app icon wears a Santa hat for Christmas, and so does your profile picture.",
      "• Snowfall and Santa hats run from December 15 to 31. Snow piles up on the tab bar, then clears and starts again. Turn it off in Settings, Appearance.",
    ],
  },
];

export function whatsNewKey(entry: WhatsNewEntry): string {
  return entry.otaGroupId ? `ota:${entry.otaGroupId}` : entry.version;
}

export function whatsNewFor(version: string, updateId: string | null): WhatsNewEntry | null {
  const forVersion = WHATS_NEW_ENTRIES.filter((entry) => entry.version === version);

  if (updateId !== null) {
    const exact = forVersion.find((entry) => entry.otaGroupId === updateId);
    if (exact) return exact;
  }

  const carried = forVersion.find((entry) => entry.otaGroupId !== undefined);
  if (carried) return carried;

  return forVersion.find((entry) => entry.otaGroupId === undefined) ?? null;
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
