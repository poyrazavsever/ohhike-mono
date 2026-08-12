import { type ReactNode, useEffect, useMemo, useState } from "react";

import { ThemeContext, type ResolvedTheme, type ThemePreference } from "./theme-context";

const STORAGE_KEY = "ohhike-landing-theme";

function isPreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function initialPreference(): ThemePreference {
  const fromDom = document.documentElement.dataset.themePreference ?? null;
  if (isPreference(fromDom)) return fromDom;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isPreference(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

function resolveTheme(preference: ThemePreference, darkSystem: boolean): ResolvedTheme {
  return preference === "system" ? (darkSystem ? "dark" : "light") : preference;
}

function updateThemeColor(theme: ResolvedTheme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0b1210" : "#f7faf8");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);
  const [darkSystem, setDarkSystem] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const resolvedTheme = resolveTheme(preference, darkSystem);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => setDarkSystem(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.style.colorScheme = resolvedTheme;
    updateThemeColor(resolvedTheme);

    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Landing remains usable when storage is blocked.
    }
  }, [preference, resolvedTheme]);

  const value = useMemo(
    () => ({ preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
