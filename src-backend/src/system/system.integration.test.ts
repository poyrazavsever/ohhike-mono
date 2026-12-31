import {
  apiErrorResponseSchema,
  systemCompatibilityResponseSchema,
  systemHealthResponseSchema,
  systemReadinessResponseSchema,
} from "@ohhike/contracts";
import { afterEach, describe, expect, it } from "vitest";

import type { LogContext, Logger } from "../observability/logger.js";
import { startTestApi, type TestApi } from "../test/support/test-api.js";

const runningApis: TestApi[] = [];

afterEach(async () => {
  while (runningApis.length) await runningApis.pop()?.close();
});

async function api(options?: Parameters<typeof startTestApi>[0]) {
  const instance = await startTestApi(options);
  runningApis.push(instance);
  return instance;
}

describe("system HTTP API", () => {
  it("serves contract-validated liveness, readiness and compatibility responses", async () => {
    const instance = await api({ clock: () => new Date("2026-08-11T10:00:00.000Z") });

    const healthResponse = await fetch(`${instance.baseUrl}/api/v1/system/health`, {
      headers: { "x-request-id": "phase-2-test" },
    });
    expect(healthResponse.status).toBe(200);
    expect(healthResponse.headers.get("x-request-id")).toBe("phase-2-test");
    expect(healthResponse.headers.get("x-content-type-options")).toBe("nosniff");
    expect(healthResponse.headers.has("x-powered-by")).toBe(false);
    expect(systemHealthResponseSchema.parse(await healthResponse.json()).data).toMatchObject({
      requestId: "phase-2-test",
      status: "ok",
      timestamp: "2026-08-11T10:00:00.000Z",
    });

    const readyResponse = await fetch(`${instance.baseUrl}/api/v1/system/ready`);
    expect(readyResponse.status).toBe(200);
    expect(systemReadinessResponseSchema.parse(await readyResponse.json()).data.status).toBe(
      "ready",
    );
    expect(
      systemReadinessResponseSchema.parse(
        await (await fetch(`${instance.baseUrl}/api/v1/system/ready`)).json(),
      ).data.checks,
    ).toMatchObject({
      expectedSchemaVersion: 5,
      migrations: "applied",
      schemaVersion: 5,
    });

    const compatibilityResponse = await fetch(
      `${instance.baseUrl}/api/v1/system/compatibility?client=web&clientVersion=0.1.0`,
    );
    expect(
      systemCompatibilityResponseSchema.parse(await compatibilityResponse.json()).data.status,
    ).toBe("compatible");

    const unsupportedResponse = await fetch(
      `${instance.baseUrl}/api/v1/system/compatibility?client=web&clientVersion=0.0.1`,
    );
    expect(
      systemCompatibilityResponseSchema.parse(await unsupportedResponse.json()).data.status,
    ).toBe("unsupported");
  });

  it("reports pending and newer incompatible schemas without starting as ready", async () => {
    const pending = await api({ migrate: false });
    const pendingResponse = await fetch(`${pending.baseUrl}/api/v1/system/ready`);
    expect(pendingResponse.status).toBe(503);
    expect(systemReadinessResponseSchema.parse(await pendingResponse.json()).data).toMatchObject({
      checks: { migrations: "pending", schemaVersion: null },
      status: "not_ready",
    });

    const incompatible = await api();
    incompatible.database.sqlite
      .prepare("UPDATE system_metadata SET value = ? WHERE key = ?")
      .run("999", "ohhike_schema_version");
    const incompatibleResponse = await fetch(`${incompatible.baseUrl}/api/v1/system/ready`);
    expect(incompatibleResponse.status).toBe(503);
    expect(
      systemReadinessResponseSchema.parse(await incompatibleResponse.json()).data,
    ).toMatchObject({
      checks: { migrations: "incompatible", schemaVersion: 999 },
      status: "not_ready",
    });
  });

  it("rate limits API requests in production and exposes retry metadata", async () => {
    const instance = await api({
      environment: {
        BETTER_AUTH_SECRET: "production-auth-secret-at-least-32-characters",
        NODE_ENV: "production",
        RATE_LIMIT_MAX: "2",
        RATE_LIMIT_WINDOW_SECONDS: "60",
        WEB_ORIGIN: "https://app.ohhike.test",
      },
    });

    await fetch(`${instance.baseUrl}/api/v1/system/health`);
    await fetch(`${instance.baseUrl}/api/v1/system/health`);
    const limited = await fetch(`${instance.baseUrl}/api/v1/system/health`);

    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    expect(apiErrorResponseSchema.parse(await limited.json()).error.code).toBe(
      "REQUEST_RATE_LIMITED",
    );
  });

  it("distinguishes a live process from a database that is not ready", async () => {
    const instance = await api();
    instance.database.close();

    const healthResponse = await fetch(`${instance.baseUrl}/api/v1/system/health`);
    const readyResponse = await fetch(`${instance.baseUrl}/api/v1/system/ready`);

    expect(healthResponse.status).toBe(200);
    expect(readyResponse.status).toBe(503);
    expect(systemReadinessResponseSchema.parse(await readyResponse.json()).data).toMatchObject({
      checks: { database: "down", migrations: "unknown" },
      status: "not_ready",
    });
  });

  it("returns stable errors for validation, unknown routes, malformed JSON and large bodies", async () => {
    const instance = await api();

    const validationResponse = await fetch(
      `${instance.baseUrl}/api/v1/system/compatibility?client=web&clientVersion=broken`,
    );
    expect(validationResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await validationResponse.json()).error.code).toBe(
      "REQUEST_VALIDATION_FAILED",
    );

    const missingResponse = await fetch(`${instance.baseUrl}/api/v1/missing`);
    expect(missingResponse.status).toBe(404);
    expect(apiErrorResponseSchema.parse(await missingResponse.json()).error.code).toBe(
      "ROUTE_NOT_FOUND",
    );

    const malformedResponse = await fetch(`${instance.baseUrl}/api/v1/system/health`, {
      body: "{",
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    expect(malformedResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await malformedResponse.json()).error.code).toBe(
      "REQUEST_MALFORMED_JSON",
    );

    const largeResponse = await fetch(`${instance.baseUrl}/api/v1/system/health`, {
      body: JSON.stringify({ value: "x".repeat(2048) }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    expect(largeResponse.status).toBe(413);
    expect(apiErrorResponseSchema.parse(await largeResponse.json()).error.code).toBe(
      "REQUEST_BODY_TOO_LARGE",
    );
  });

  it("rejects disallowed browser origins and never logs request bodies", async () => {
    const logs: LogContext[] = [];
    const logger: Logger = {
      error: (context) => logs.push(context),
      info: (context) => logs.push(context),
      warn: (context) => logs.push(context),
    };
    const instance = await api({ logger });

    const response = await fetch(`${instance.baseUrl}/api/v1/missing`, {
      body: JSON.stringify({ secret: "must-not-appear" }),
      headers: {
        "content-type": "application/json",
        origin: "https://not-allowed.example",
      },
      method: "POST",
    });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(response.status).toBe(403);
    expect(apiErrorResponseSchema.parse(await response.json()).error.code).toBe(
      "REQUEST_ORIGIN_NOT_ALLOWED",
    );
    expect(JSON.stringify(logs)).not.toContain("must-not-appear");
  });
});
