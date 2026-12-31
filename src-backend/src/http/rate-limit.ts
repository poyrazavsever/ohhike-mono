import type { RequestHandler } from "express";

import { HttpError } from "./errors.js";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export function createRateLimitMiddleware(options: {
  clock?: () => number;
  enabled: boolean;
  max: number;
  windowMs: number;
}): RequestHandler {
  const entries = new Map<string, RateLimitEntry>();
  const clock = options.clock ?? Date.now;

  return (request, response, next) => {
    if (!options.enabled) {
      next();
      return;
    }

    const now = clock();
    const key = request.ip ?? request.socket.remoteAddress ?? "unknown";
    const current = entries.get(key);
    const entry =
      !current || current.resetAt <= now ? { count: 0, resetAt: now + options.windowMs } : current;
    entry.count += 1;
    entries.set(key, entry);

    response.setHeader("RateLimit-Limit", String(options.max));
    response.setHeader("RateLimit-Remaining", String(Math.max(0, options.max - entry.count)));
    response.setHeader("RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));

    if (entries.size > 10_000) {
      for (const [candidateKey, candidate] of entries) {
        if (candidate.resetAt <= now) entries.delete(candidateKey);
      }
    }

    if (entry.count > options.max) {
      response.setHeader(
        "Retry-After",
        String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))),
      );
      next(
        new HttpError(
          429,
          "REQUEST_RATE_LIMITED",
          "Çok fazla istek gönderildi. Biraz sonra yeniden deneyin.",
        ),
      );
      return;
    }

    next();
  };
}
