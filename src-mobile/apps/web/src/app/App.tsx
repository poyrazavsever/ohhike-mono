import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { RouterProvider } from "react-router-dom";

import { SessionProvider } from "@/features/auth/SessionProvider";
import { ApiClientError } from "@/shared/api/client";

import { AppErrorBoundary } from "./AppErrorBoundary";
import { createAppRouter } from "./router";
import { ServerThemeSync } from "./theme/ServerThemeSync";
import { ThemeProvider } from "./theme/ThemeProvider";

function shouldRetry(failureCount: number, error: unknown) {
  if (failureCount >= 2) return false;
  if (!(error instanceof ApiClientError)) return failureCount < 1;
  if (error.kind === "network" || error.kind === "timeout") return true;
  return error.kind === "http" && (error.status ?? 0) >= 500;
}

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: shouldRetry,
            staleTime: 30_000,
          },
          mutations: { retry: false },
        },
      }),
  );
  const [router] = useState(createAppRouter);

  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <ServerThemeSync />
            <RouterProvider router={router} />
          </SessionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}
