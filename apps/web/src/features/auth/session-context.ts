import type { Me, UpdateUserPreferencesRequest, UserPreferences } from "@ohhike/contracts";
import { createContext, useContext } from "react";

export const sessionQueryKey = ["auth", "me"] as const;

export type SessionStatus = "authenticated" | "error" | "loading" | "anonymous";

export interface SessionContextValue {
  clearSession: () => void;
  expired: boolean;
  me: Me | null;
  refreshSession: () => Promise<void>;
  status: SessionStatus;
  updatePreferences: (patch: UpdateUserPreferencesRequest) => Promise<UserPreferences>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession, SessionProvider içinde kullanılmalıdır.");
  return context;
}
