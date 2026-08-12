import type { RequestHandler } from "express";

import type { AppConfig } from "../config/env.js";
import type { DatabaseResources } from "../db/client.js";

const signUpDisabledResponse = {
  code: "EMAIL_PASSWORD_SIGN_UP_DISABLED",
  message: "Email and password sign up is not enabled",
  status: "BAD_REQUEST",
  statusCode: 400,
} as const;

export function isBootstrapSignUpAvailable(
  database: DatabaseResources,
  config: AppConfig,
): boolean {
  if (!config.signUpEnabled) return false;
  const existingUser = database.sqlite.prepare("SELECT 1 FROM user LIMIT 1").get();
  return existingUser === undefined;
}

export function createBootstrapSignUpGuard(
  database: DatabaseResources,
  config: AppConfig,
): RequestHandler {
  let queue: Promise<void> = Promise.resolve();

  return async (_request, response, next) => {
    const previous = queue;
    let release: () => void = () => undefined;
    queue = new Promise<void>((resolve) => {
      release = resolve;
    });

    await previous;

    if (!isBootstrapSignUpAvailable(database, config)) {
      release();
      response.status(400).json(signUpDisabledResponse);
      return;
    }

    let released = false;
    const releaseOnce = () => {
      if (released) return;
      released = true;
      release();
    };
    response.once("finish", releaseOnce);
    response.once("close", releaseOnce);
    next();
  };
}
