import { useEffect } from "react";

import { useDebounce } from "@/hooks/useDebounce";

export const MAX_SEARCH_LOADED_ROWS = 450;

interface UseSearchSweepOptions {
  query: string;
  loadedCount: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  stopped?: boolean;
  fetchNextPage: () => Promise<unknown>;
}

export function useSearchSweep({
  query,
  loadedCount,
  hasNextPage,
  isFetchingNextPage,
  stopped = false,
  fetchNextPage,
}: UseSearchSweepOptions): { isSweeping: boolean; isCapped: boolean } {
  const debouncedQuery = useDebounce(query, 300);
  const searching = debouncedQuery.trim().length > 0;
  const isCapped = searching && hasNextPage && loadedCount >= MAX_SEARCH_LOADED_ROWS;
  const isSweeping = searching && !stopped && hasNextPage && loadedCount < MAX_SEARCH_LOADED_ROWS;

  useEffect(() => {
    if (!isSweeping || isFetchingNextPage) return;
    void fetchNextPage();
  }, [isSweeping, isFetchingNextPage, fetchNextPage, loadedCount, debouncedQuery]);

  return { isSweeping, isCapped };
}
