import { useCallback, useEffect, useRef, useState } from "react";
import * as Updates from "expo-updates";

import { useOnlineManager } from "@/lib/use-online-manager";

export function useOTAUpdates(): {
  updateReady: boolean;
  reload: () => Promise<void>;
} {
  const isOnline = useOnlineManager();
  const hasChecked = useRef(false);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;
    if (!isOnline || hasChecked.current) return;

    hasChecked.current = true;

    async function run() {
      try {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          setUpdateReady(true);
        }
      } catch {}
    }

    void run();
  }, [isOnline]);

  const reload = useCallback(() => Updates.reloadAsync(), []);

  return { updateReady, reload };
}
