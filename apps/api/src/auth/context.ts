import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { HttpError } from "../http/errors.js";
import type { OhhikeAuth } from "./auth.js";

export type RequestAuthContext = NonNullable<Awaited<ReturnType<OhhikeAuth["api"]["getSession"]>>>;

const authContextKey = "ohhikeAuthContext";

export function createRequireAuth(auth: OhhikeAuth): RequestHandler {
  return async (request, response, next) => {
    try {
      const authContext = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      });

      if (!authContext) {
        next(new HttpError(401, "AUTH_REQUIRED", "Devam etmek için oturum açmalısınız."));
        return;
      }

      response.locals[authContextKey] = authContext;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function getAuthContext(locals: Record<string, unknown>): RequestAuthContext {
  const authContext = locals[authContextKey];
  if (!authContext) throw new HttpError(500, "AUTH_CONTEXT_MISSING", "Oturum bağlamı bulunamadı.");
  return authContext as RequestAuthContext;
}
