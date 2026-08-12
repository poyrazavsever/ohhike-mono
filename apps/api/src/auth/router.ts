import {
  authPolicyResponseSchema,
  meResponseSchema,
  updateUserPreferencesRequestSchema,
  userPreferencesResponseSchema,
} from "@ohhike/contracts";
import { Router } from "express";

import type { AppConfig } from "../config/env.js";
import type { DatabaseResources } from "../db/client.js";
import { authPasswordPolicy, type OhhikeAuth } from "./auth.js";
import { createRequireAuth, getAuthContext } from "./context.js";
import { ensureUserPreferences, updateUserPreferences } from "./preferences.js";

export function createIdentityRouter(options: {
  auth: OhhikeAuth;
  config: AppConfig;
  database: DatabaseResources;
}) {
  const router = Router();

  router.get("/auth/policy", (_request, response) => {
    response.json(
      authPolicyResponseSchema.parse({
        data: {
          password: authPasswordPolicy,
          signUpEnabled: options.config.signUpEnabled,
        },
      }),
    );
  });

  router.get("/me", createRequireAuth(options.auth), async (_request, response) => {
    const { session, user } = getAuthContext(response.locals);
    const preferences = await ensureUserPreferences(
      options.database,
      user.id,
      options.config.defaultTimezone,
    );

    response.json(
      meResponseSchema.parse({
        data: {
          preferences,
          session: {
            expiresAt: session.expiresAt.toISOString(),
            id: session.id,
          },
          user: {
            email: user.email,
            id: user.id,
            name: user.name,
          },
        },
      }),
    );
  });

  router.patch("/me/preferences", createRequireAuth(options.auth), async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const input = updateUserPreferencesRequestSchema.parse(request.body);
    const preferences = await updateUserPreferences(
      options.database,
      user.id,
      options.config.defaultTimezone,
      input,
    );

    response.json(userPreferencesResponseSchema.parse({ data: preferences }));
  });

  return router;
}
