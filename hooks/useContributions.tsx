import { getContributionStats } from "@/lib/contribution-stats";
import { fetchContributionGraph } from "@/lib/github-graphql";
import { queryKeys } from "@/lib/query-client";
import { refreshContributionWidget } from "@/lib/widget-refresh";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";

export const contributionsQueryOptions = queryOptions({
  queryKey: queryKeys.contributions(),
  queryFn: fetchContributionGraph,
  staleTime: 1000 * 60 * 15,
});

function localDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function useContributions() {
  const query = useQuery(contributionsQueryOptions);
  const weeks = query.data?.weeks;
  const [today, setToday] = useState(() => localDay(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function scheduleNextDay(now: Date) {
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(syncDay, midnight.getTime() - now.getTime());
    }
    function syncDay() {
      clearTimeout(timer);
      const now = new Date();
      setToday(localDay(now));
      scheduleNextDay(now);
    }
    scheduleNextDay(new Date());
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") syncDay();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (query.data?.weeks.length) {
      refreshContributionWidget().catch(() =>
        console.warn("Could not update the contribution widget"),
      );
    }
  }, [query.data?.weeks.length]);

  const stats = useMemo(() => getContributionStats(weeks, today), [weeks, today]);

  return {
    weeks: weeks ?? [],
    totalContributions: query.data?.totalContributions ?? 0,
    stats,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    dataUpdatedAt: query.dataUpdatedAt,
  };
}
