import { useEffect } from "react";

import { useSession } from "@/features/auth/session-context";

import { useTheme } from "./theme-context";

export function ServerThemeSync() {
  const session = useSession();
  const { setPreference } = useTheme();
  const serverTheme = session.me?.preferences.theme;

  useEffect(() => {
    if (serverTheme) setPreference(serverTheme);
  }, [serverTheme, setPreference]);

  return null;
}
