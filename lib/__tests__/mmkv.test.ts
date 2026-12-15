import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => {
  const store = new Map<string, unknown>();
  return {
    store,
    resetWatchlist: vi.fn(),
    clearRecentSearches: vi.fn(),
  };
});

vi.mock("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: (key: string) => m.store.get(key) as string | undefined,
    getBoolean: (key: string) => m.store.get(key) as boolean | undefined,
    set: (key: string, value: unknown) => m.store.set(key, value),
    remove: (key: string) => m.store.delete(key),
    clearAll: () => m.store.clear(),
  }),
}));
vi.mock("@/stores/watchlist.store", () => ({
  useWatchlistStore: { getState: () => ({ reset: m.resetWatchlist }) },
}));
vi.mock("@/stores/recent-searches.store", () => ({
  useRecentSearchesStore: {
    getState: () => ({ clearAll: m.clearRecentSearches }),
  },
}));

import {
  clearAllMMKV,
  mmkv,
  mmkvStorage,
  SNOWFALL_KEY,
  THEME_KEY,
  WHATS_NEW_SEEN_KEY,
} from "@/lib/mmkv";

beforeEach(() => {
  m.store.clear();
  vi.clearAllMocks();
});

it("stores, reads, and removes values through the persister storage adapter", () => {
  mmkvStorage.setItem("cache", "{}");
  expect(mmkvStorage.getItem("cache")).toBe("{}");

  mmkvStorage.removeItem("cache");
  expect(mmkvStorage.getItem("cache")).toBeNull();
});

describe("clearAllMMKV", () => {
  it("keeps the saved theme", () => {
    mmkv.set(THEME_KEY, "tokyoNight");

    clearAllMMKV();

    expect(mmkv.getString(THEME_KEY)).toBe("tokyoNight");
  });

  it("keeps the saved snowfall preference", () => {
    mmkv.set(SNOWFALL_KEY, false);

    clearAllMMKV();

    expect(mmkv.getBoolean(SNOWFALL_KEY)).toBe(false);
  });

  it("keeps the whats-new seen marker", () => {
    mmkv.set(WHATS_NEW_SEEN_KEY, "1.10.2");

    clearAllMMKV();

    expect(mmkv.getString(WHATS_NEW_SEEN_KEY)).toBe("1.10.2");
  });

  it("removes cached data and resets the account stores", () => {
    mmkv.set("REACT_QUERY_OFFLINE_CACHE", "{}");
    mmkv.set(THEME_KEY, "dracula");

    clearAllMMKV();

    expect(mmkv.getString("REACT_QUERY_OFFLINE_CACHE")).toBeUndefined();
    expect(m.resetWatchlist).toHaveBeenCalledOnce();
    expect(m.clearRecentSearches).toHaveBeenCalledOnce();
  });

  it("does not write a theme when none was saved", () => {
    clearAllMMKV();

    expect(mmkv.getString(THEME_KEY)).toBeUndefined();
  });
});
