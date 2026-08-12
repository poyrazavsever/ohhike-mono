import { CalendarDays, Footprints, ListChecks, Settings, Utensils } from "lucide-react";

export const navigationItems = [
  { to: "/", label: "Bugün", icon: Footprints, end: true },
  { to: "/week", label: "Haftam", icon: CalendarDays, end: false },
  { to: "/records", label: "Kayıtlar", icon: ListChecks, end: false },
  { to: "/nutrition", label: "Beslenme", icon: Utensils, end: false },
  { to: "/settings", label: "Ayarlar", icon: Settings, end: false },
] as const;

export const routeTitles = [
  { test: (path: string) => path === "/", title: "Bugün" },
  { test: (path: string) => path.startsWith("/week"), title: "Haftam" },
  { test: (path: string) => path.startsWith("/records"), title: "Kayıtlar" },
  { test: (path: string) => path.startsWith("/nutrition"), title: "Beslenme" },
  { test: (path: string) => path.startsWith("/settings/users"), title: "Kullanıcılar" },
  { test: (path: string) => path.startsWith("/settings"), title: "Ayarlar" },
  { test: (path: string) => path.startsWith("/auth"), title: "Hesap" },
] as const;

export function getRouteTitle(pathname: string) {
  return routeTitles.find(({ test }) => test(pathname))?.title ?? "Ohhike";
}
