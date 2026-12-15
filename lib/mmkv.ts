import { createMMKV } from "react-native-mmkv";
import { useRecentSearchesStore } from "@/stores/recent-searches.store";
import { useWatchlistStore } from "@/stores/watchlist.store";

export const mmkv = createMMKV({ id: "shikai-cache" });

export const THEME_KEY = "shikai-theme";
export const SNOWFALL_KEY = "shikai-snowfall";

export const mmkvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => {
    mmkv.remove(key);
  },
};

// Clears every MMKV-backed store, not just the React Query cache instance.
// Must stay exhaustive: watchlist/recent-searches are account-specific data
// that would otherwise leak into the next account signed in on this device.
// The theme and the snowfall preference are device settings, not account data, so they survive the wipe.
export function clearAllMMKV() {
  const theme = mmkv.getString(THEME_KEY);
  const snowfall = mmkv.getBoolean(SNOWFALL_KEY);
  mmkv.clearAll();
  if (theme) mmkv.set(THEME_KEY, theme);
  if (snowfall !== undefined) mmkv.set(SNOWFALL_KEY, snowfall);
  useWatchlistStore.getState().reset();
  useRecentSearchesStore.getState().clearAll();
}
