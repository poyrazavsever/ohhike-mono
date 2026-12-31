import { lazy, Suspense, type ReactNode } from "react";

import { RouteLoading } from "./RouteLoading";

const TodayPage = lazy(() =>
  import("@/pages/activity/ActivityPages").then((module) => ({ default: module.TodayPage })),
);
const RecordsPage = lazy(() =>
  import("@/pages/activity/ActivityPages").then((module) => ({ default: module.RecordsPage })),
);
const WeekPage = lazy(() =>
  import("@/pages/planning/PlanningPage").then((module) => ({ default: module.WeekPage })),
);
const SettingsPage = lazy(() =>
  import("@/pages/settings/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const SettingsUsersPage = lazy(() =>
  import("@/pages/settings/SettingsUsersPage").then((module) => ({
    default: module.SettingsUsersPage,
  })),
);
const NutritionPage = lazy(() =>
  import("@/pages/nutrition/NutritionPage").then((module) => ({ default: module.NutritionPage })),
);

function fallback(element: ReactNode) {
  return <Suspense fallback={<RouteLoading />}>{element}</Suspense>;
}

export function TodayRoute() {
  return fallback(<TodayPage />);
}

export function RecordsRoute() {
  return fallback(<RecordsPage />);
}

export function WeekRoute() {
  return fallback(<WeekPage />);
}

export function SettingsRoute() {
  return fallback(<SettingsPage />);
}

export function SettingsUsersRoute() {
  return fallback(<SettingsUsersPage />);
}

export function NutritionRoute() {
  return fallback(<NutritionPage />);
}
