import { useQuery } from "@tanstack/react-query";

import { useInfinitePagedQuery } from "@/hooks/useInfinitePagedQuery";
import { useUsername } from "@/hooks/useUser";
import { fetchGist, fetchGists } from "@/lib/github-rest";
import { isSameGitHubLogin } from "@/lib/github-utils";
import { queryKeys } from "@/lib/query-client";

const PER_PAGE = 30;

export function useGists(username: string) {
  const myLogin = useUsername();
  const isSelf = isSameGitHubLogin(myLogin, username);
  const loginReady = Boolean(myLogin);
  const {
    items: gists,
    isLoading,
    ...rest
  } = useInfinitePagedQuery(
    {
      queryKey: queryKeys.gists(username, isSelf),
      queryFn: ({ pageParam }) => fetchGists(username, isSelf, pageParam, PER_PAGE),
      enabled: Boolean(username) && loginReady,
      staleTime: 1000 * 60 * 5,
    },
    (data) => data?.pages.flatMap((p) => p.gists) ?? [],
  );

  return { gists, isSelf, isLoading: isLoading || (Boolean(username) && !loginReady), ...rest };
}

export function useGist(id: string) {
  return useQuery({
    queryKey: queryKeys.gist(id),
    queryFn: () => fetchGist(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
}
