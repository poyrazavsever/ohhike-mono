import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";

import type { AppConfig } from "../config/env.js";
import type { DatabaseResources } from "../db/client.js";
import * as schema from "../db/schema.js";

export const authPasswordPolicy = {
  maxLength: 128,
  minLength: 8,
} as const;

export function createAuth(database: DatabaseResources, config: AppConfig) {
  return betterAuth({
    advanced: {
      cookiePrefix: "ohhike",
      useSecureCookies: config.authSecureCookies,
    },
    basePath: "/api/auth",
    baseURL: config.betterAuthUrl,
    database: drizzleAdapter(database.db, {
      provider: "sqlite",
      schema,
    }),
    emailAndPassword: {
      autoSignIn: true,
      disableSignUp: !config.signUpEnabled,
      enabled: true,
      maxPasswordLength: authPasswordPolicy.maxLength,
      minPasswordLength: authPasswordPolicy.minLength,
    },
    logger: {
      disabled: config.logLevel === "silent",
    },
    rateLimit: {
      enabled: config.nodeEnv === "production",
      max: 100,
      window: 60,
    },
    secret: config.betterAuthSecret,
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    trustedOrigins: [config.webOrigin],
  });
}

export type OhhikeAuth = ReturnType<typeof createAuth>;
