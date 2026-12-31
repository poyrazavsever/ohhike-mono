import { type ReactNode, useEffect, useMemo, useState } from "react";

import { ThemeContext, type ThemePreference } from "./theme-context";

type ResolvedTheme = Exclude<ThemePreference, "system">;

const STORAGE_KEY = "ohhike-theme";
const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: "#f7faf8",
  dark: "#0b1210",
};

function isPreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function initialPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const fromDom = document.documentElement.dataset.themePreference ?? null;
  if (isPreference(fromDom)) return fromDom;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return isPreference(saved) ? saved : "system";
}

function resolveTheme(preference: ThemePreference, darkSystem: boolean): ResolvedTheme {
  return preference === "system" ? (darkSystem ? "dark" : "light") : preference;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);
  const [darkSystem, setDarkSystem] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches,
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
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[resolvedTheme]);
    window.localStorage.setItem(STORAGE_KEY, preference);
  }, [preference, resolvedTheme]);

  const value = useMemo(
    () => ({ preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
