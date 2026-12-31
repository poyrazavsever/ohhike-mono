import type { RequestHandler } from "express";

import type { AppConfig } from "../config/env.js";

const signUpDisabledResponse = {
  code: "EMAIL_PASSWORD_SIGN_UP_DISABLED",
  message: "Email and password sign up is not enabled",
  status: "BAD_REQUEST",
  statusCode: 400,
} as const;

export function createSignUpGuard(config: AppConfig): RequestHandler {
  return (_request, response, next) => {
    if (config.signUpEnabled) next();
    else response.status(400).json(signUpDisabledResponse);
  };
}
