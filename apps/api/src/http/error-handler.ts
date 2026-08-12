import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

import type { Logger } from "../observability/logger.js";
import { HttpError } from "./errors.js";

interface ParserError extends SyntaxError {
  status?: number;
  type?: string;
}

function validationError(error: ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    fieldErrors[issue.path.join(".") || "request"] ??= issue.message;
  }

  return new HttpError(400, "REQUEST_VALIDATION_FAILED", "İstek doğrulanamadı.", {
    cause: error,
    fieldErrors,
  });
}

function normalizeError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;
  if (error instanceof ZodError) return validationError(error);

  if (error instanceof SyntaxError) {
    const parserError = error as ParserError;
    if (parserError.type === "entity.parse.failed") {
      return new HttpError(400, "REQUEST_MALFORMED_JSON", "JSON gövdesi geçersiz.", {
        cause: error,
      });
    }
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    return new HttpError(413, "REQUEST_BODY_TOO_LARGE", "İstek gövdesi izin verilenden büyük.", {
      cause: error,
    });
  }

  return new HttpError(500, "INTERNAL_ERROR", "Beklenmeyen bir sunucu hatası oluştu.", {
    cause: error,
  });
}

export const notFoundMiddleware: RequestHandler = (request, _response, next) => {
  next(new HttpError(404, "ROUTE_NOT_FOUND", `${request.method} ${request.path} bulunamadı.`));
};

export function createErrorHandler(logger: Logger, exposeDetails: boolean): ErrorRequestHandler {
  return (error, _request, response, next) => {
    if (response.headersSent) {
      next(error);
      return;
    }

    const normalized = normalizeError(error);
    if (normalized.status >= 500) {
      logger.error({
        code: normalized.code,
        errorName: error instanceof Error ? error.name : "UnknownError",
        event: "http_error",
        ...(exposeDetails && error instanceof Error ? { errorMessage: error.message } : {}),
        requestId: response.locals.requestId,
        status: normalized.status,
      });
    }

    response.status(normalized.status).json({
      error: {
        code: normalized.code,
        ...(normalized.fieldErrors ? { fieldErrors: normalized.fieldErrors } : {}),
        message: normalized.message,
        requestId: response.locals.requestId,
      },
    });
  };
}
