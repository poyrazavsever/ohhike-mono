import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Me } from "@ohhike/contracts";
import { type ReactNode, useEffect, useMemo } from "react";

import { getMe, updatePreferences } from "./auth-service";
import {
  SessionContext,
  sessionQueryKey,
  type SessionContextValue,
  type SessionStatus,
} from "./session-context";

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryFn: getMe,
    queryKey: sessionQueryKey,
    refetchOnWindowFocus: true,
    retry: 1,
    staleTime: 15_000,
  });

  useEffect(() => {
    const expireSession = () => queryClient.setQueryData(sessionQueryKey, null);
    window.addEventListener("ohhike:session-expired", expireSession);
    return () => window.removeEventListener("ohhike:session-expired", expireSession);
  }, [queryClient]);

  const value = useMemo<SessionContextValue>(() => {
    const status: SessionStatus = query.isPending
      ? "loading"
      : query.isError
        ? "error"
        : query.data
          ? "authenticated"
          : "anonymous";

    return {
      clearSession: () => {
        queryClient.setQueryData(sessionQueryKey, null);
      },
      expired: status === "anonymous",
      me: query.data ?? null,
      refreshSession: async () => {
        await query.refetch();
      },
      status,
      updatePreferences: async (patch) => {
        const preferences = await updatePreferences(patch);
        queryClient.setQueryData<Me | null>(sessionQueryKey, (current) =>
          current ? { ...current, preferences } : current,
        );
        return preferences;
      },
    };
  }, [query, queryClient]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
