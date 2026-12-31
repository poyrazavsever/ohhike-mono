import { createAuthClient } from "better-auth/react";

const configuredBaseUrl = import.meta.env.VITE_AUTH_BASE_URL;

export const authClient = createAuthClient(
  configuredBaseUrl
    ? {
        baseURL: configuredBaseUrl,
      }
    : {},
);
