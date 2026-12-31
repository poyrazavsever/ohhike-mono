import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";

import type { Logger } from "../observability/logger.js";

const acceptedRequestId = /^[A-Za-z0-9._:-]{1,128}$/;

export function requestContextMiddleware(logger: Logger) {
  return (request: Request, response: Response, next: NextFunction) => {
    const incomingRequestId = request.header("x-request-id");
    const requestId =
      incomingRequestId && acceptedRequestId.test(incomingRequestId)
        ? incomingRequestId
        : randomUUID();
    const startedAt = performance.now();

    response.locals.requestId = requestId;
    response.setHeader("x-request-id", requestId);

    response.on("finish", () => {
      logger.info({
        durationMs: Number((performance.now() - startedAt).toFixed(2)),
        event: "http_request",
        method: request.method,
        path: request.path,
        requestId,
        status: response.statusCode,
      });
    });

    next();
  };
}
