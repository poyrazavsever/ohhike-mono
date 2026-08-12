import { createBrowserRouter, type RouteObject } from "react-router-dom";

import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import { RouteErrorPage } from "@/pages/RouteErrorPage";
import { AuthPage } from "@/pages/auth/AuthPage";
import { AppShell } from "@/widgets/app-shell/AppShell";

import {
  NutritionRoute,
  RecordsRoute,
  SettingsRoute,
  SettingsUsersRoute,
  TodayRoute,
  WeekRoute,
} from "./LazyRoutes";

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: <TodayRoute />,
      },
      {
        path: "week",
        element: <WeekRoute />,
      },
      {
        path: "records",
        element: <RecordsRoute />,
      },
      {
        path: "nutrition",
        element: <NutritionRoute />,
      },
      {
        path: "settings",
        element: <SettingsRoute />,
      },
      {
        path: "settings/users",
        element: <SettingsUsersRoute />,
      },
    ],
  },
  {
    path: "/auth/login",
    element: <AuthPage mode="login" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: "/auth/sign-up",
    element: <AuthPage mode="sign-up" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: "*",
    element: <RouteErrorPage notFound />,
  },
];

export function createAppRouter() {
  return createBrowserRouter(appRoutes);
}
