import Constants from "expo-constants";
import * as Updates from "expo-updates";
import { useEffect, useRef } from "react";

import { useAlert } from "@/components/shared/Alert";
import { mmkv, WHATS_NEW_SEEN_KEY } from "@/lib/mmkv";
import { whatsNewDecision, whatsNewFor, whatsNewKey } from "@/lib/whats-new";

/** Shows the what's-new dialog once per release, from the app stack after boot. The seen marker is written at presentation time, so dismissing by backdrop tap or killing the app mid-dialog does not bring it back. */
export function useWhatsNewPrompt(signedIn: boolean) {
  const alert = useAlert();
  const decided = useRef(false);

  useEffect(() => {
    if (decided.current) return;

    const version = Constants.expoConfig?.version ?? "1.0.0";
    const entry = whatsNewFor(version, Updates.updateId);
    const seen = mmkv.getString(WHATS_NEW_SEEN_KEY) ?? null;

    if (!entry) {
      if (seen === null) {
        mmkv.set(WHATS_NEW_SEEN_KEY, version);
        decided.current = true;
      }
      return;
    }

    const decision = whatsNewDecision(entry, seen, signedIn);
    if (decision === "none") {
      decided.current = true;
      return;
    }
    if (decision === "seed") {
      mmkv.set(WHATS_NEW_SEEN_KEY, whatsNewKey(entry));
      decided.current = true;
      return;
    }
    if (!signedIn) return;

    decided.current = true;
    mmkv.set(WHATS_NEW_SEEN_KEY, whatsNewKey(entry));
    alert.show({
      variant: "info",
      title: entry.title,
      message: entry.lines.join("\n\n"),
      actions: [{ text: "Got it" }],
    });
  }, [alert, signedIn]);
}
