import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { parseEnvironment } from "./env.js";

describe("API environment contract", () => {
  it("applies safe local defaults", () => {
    const config = parseEnvironment({});

    expect(config).toMatchObject({
      bodyLimit: "64kb",
      databasePath: "./data/ohhike.sqlite",
      defaultTimezone: "UTC",
      host: "127.0.0.1",
      operatorUserIds: [],
      port: 3001,
      rateLimitEnabled: false,
      rateLimitMax: 300,
      rateLimitWindowMs: 60_000,
      signUpEnabled: true,
      trustProxy: false,
      webOrigin: "http://127.0.0.1:5173",
    });
  });

  it("rejects missing production origins, invalid ports and short auth secrets before listen", () => {
    expect(() => parseEnvironment({ NODE_ENV: "production" })).toThrow(ZodError);
    expect(() =>
      parseEnvironment({ NODE_ENV: "production", WEB_ORIGIN: "https://app.ohhike.test" }),
    ).toThrow(ZodError);
    expect(() => parseEnvironment({ PORT: "70000", WEB_ORIGIN: "http://127.0.0.1:5173" })).toThrow(
      ZodError,
    );
    expect(() =>
      parseEnvironment({
        BETTER_AUTH_SECRET: "short",
        WEB_ORIGIN: "http://127.0.0.1:5173",
      }),
    ).toThrow(ZodError);
    expect(() => parseEnvironment({ DEFAULT_TIMEZONE: "Mars/Olympus" })).toThrow(ZodError);
    expect(() =>
      parseEnvironment({
        BETTER_AUTH_SECRET: "replace-this-placeholder-with-a-random-secret-before-starting",
        NODE_ENV: "production",
        WEB_ORIGIN: "https://app.ohhike.test",
      }),
    ).toThrow(ZodError);
    expect(() =>
      parseEnvironment({
        BETTER_AUTH_SECRET: "production-auth-secret-at-least-32-characters",
        NODE_ENV: "production",
        WEB_ORIGIN: "http://app.ohhike.test",
      }),
    ).toThrow(ZodError);

    expect(
      parseEnvironment({
        BETTER_AUTH_SECRET: "production-auth-secret-at-least-32-characters",
        NODE_ENV: "production",
        WEB_ORIGIN: "https://app.ohhike.test",
      }),
    ).toMatchObject({ authSecureCookies: true, rateLimitEnabled: true });
    expect(
      parseEnvironment({
        BETTER_AUTH_SECRET: "production-auth-secret-at-least-32-characters",
        NODE_ENV: "production",
        WEB_ORIGIN: "http://127.0.0.1:8080",
      }),
    ).toMatchObject({ authSecureCookies: true });
  });

  it("reads operator accounts from a comma separated list", () => {
    expect(parseEnvironment({ OPERATOR_USER_IDS: " one, two ,," }).operatorUserIds).toEqual([
      "one",
      "two",
    ]);
  });

  it("rejects invalid request limit settings", () => {
    expect(() => parseEnvironment({ RATE_LIMIT_MAX: "0" })).toThrow(ZodError);
    expect(() => parseEnvironment({ RATE_LIMIT_WINDOW_SECONDS: "0" })).toThrow(ZodError);
  });
});
