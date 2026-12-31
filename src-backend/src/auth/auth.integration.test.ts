import {
  apiErrorResponseSchema,
  authPolicyResponseSchema,
  authServiceErrorResponseSchema,
  managedUserListResponseSchema,
  managedUserResponseSchema,
  meResponseSchema,
  userPreferencesResponseSchema,
} from "@ohhike/contracts";
import { count } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";

import { user, userPreferences } from "../db/schema.js";
import { startTestApi, type TestApi } from "../test/support/test-api.js";

const runningApis: TestApi[] = [];
const password = "movement-is-good-2026";

afterEach(async () => {
  while (runningApis.length) await runningApis.pop()?.close();
});

async function api(options?: Parameters<typeof startTestApi>[0]) {
  const instance = await startTestApi(options);
  runningApis.push(instance);
  return instance;
}

function getSetCookies(response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  return (
    headers.getSetCookie?.() ?? ([response.headers.get("set-cookie")].filter(Boolean) as string[])
  );
}

function cookieHeader(response: Response) {
  return getSetCookies(response)
    .map((cookie) => cookie.split(";", 1)[0])
    .filter(Boolean)
    .join("; ");
}

async function signUp(instance: TestApi, email: string, name = "Ohhike User") {
  return fetch(`${instance.baseUrl}/api/auth/sign-up/email`, {
    body: JSON.stringify({ email, name, password }),
    headers: {
      "content-type": "application/json",
      origin: instance.config.webOrigin,
    },
    method: "POST",
  });
}

async function getMe(instance: TestApi, cookie?: string) {
  return fetch(`${instance.baseUrl}/api/v1/me`, {
    ...(cookie ? { headers: { cookie } } : {}),
  });
}

async function createUserAsOperator(
  instance: TestApi,
  operatorCookie: string,
  email: string,
  name = "Ohhike User",
) {
  return fetch(`${instance.baseUrl}/api/v1/users`, {
    body: JSON.stringify({ email, name, password }),
    headers: { "content-type": "application/json", cookie: operatorCookie },
    method: "POST",
  });
}

async function signIn(instance: TestApi, email: string) {
  return fetch(`${instance.baseUrl}/api/auth/sign-in/email`, {
    body: JSON.stringify({ email, password }),
    headers: {
      "content-type": "application/json",
      origin: instance.config.webOrigin,
    },
    method: "POST",
  });
}

describe("Better Auth vertical slice", () => {
  it("supports signup, protected me, refresh, logout and login with a real SQLite session", async () => {
    const instance = await api();
    const signupResponse = await signUp(instance, "first@ohhike.local", "First User");

    expect(signupResponse.status).toBe(200);
    const firstCookie = cookieHeader(signupResponse);
    expect(firstCookie).toContain("ohhike.session_token=");

    const meResponse = await getMe(instance, firstCookie);
    expect(meResponse.status).toBe(200);
    const me = meResponseSchema.parse(await meResponse.json()).data;
    expect(me.user).toMatchObject({ email: "first@ohhike.local", name: "First User" });
    expect(me.capabilities.manageUsers).toBe(false);
    expect(me.preferences).toEqual({ theme: "system", timezone: "UTC" });

    const refreshedResponse = await getMe(instance, firstCookie);
    expect(meResponseSchema.parse(await refreshedResponse.json()).data.user.id).toBe(me.user.id);

    const logoutResponse = await fetch(`${instance.baseUrl}/api/auth/sign-out`, {
      body: "{}",
      headers: {
        "content-type": "application/json",
        cookie: firstCookie,
        origin: instance.config.webOrigin,
      },
      method: "POST",
    });
    expect(logoutResponse.status).toBe(200);

    const expiredResponse = await getMe(instance, firstCookie);
    expect(expiredResponse.status).toBe(401);
    expect(apiErrorResponseSchema.parse(await expiredResponse.json()).error.code).toBe(
      "AUTH_REQUIRED",
    );

    const loginResponse = await fetch(`${instance.baseUrl}/api/auth/sign-in/email`, {
      body: JSON.stringify({ email: "first@ohhike.local", password }),
      headers: {
        "content-type": "application/json",
        origin: instance.config.webOrigin,
      },
      method: "POST",
    });
    expect(loginResponse.status).toBe(200);
    expect((await getMe(instance, cookieHeader(loginResponse))).status).toBe(200);
  });

  it("keeps public signup open after the first account", async () => {
    const instance = await api();
    const policyResponse = await fetch(`${instance.baseUrl}/api/v1/auth/policy`);

    expect(authPolicyResponseSchema.parse(await policyResponse.json()).data).toEqual({
      password: { maxLength: 128, minLength: 8 },
      signUpEnabled: true,
    });

    expect((await signUp(instance, "errors@ohhike.local")).status).toBe(200);
    const secondPolicy = await fetch(`${instance.baseUrl}/api/v1/auth/policy`);
    expect(authPolicyResponseSchema.parse(await secondPolicy.json()).data.signUpEnabled).toBe(true);
    expect((await signUp(instance, "second@ohhike.local")).status).toBe(200);

    const invalidLoginResponse = await fetch(`${instance.baseUrl}/api/auth/sign-in/email`, {
      body: JSON.stringify({ email: "errors@ohhike.local", password: "wrong-password" }),
      headers: {
        "content-type": "application/json",
        origin: instance.config.webOrigin,
      },
      method: "POST",
    });
    expect(invalidLoginResponse.status).toBe(401);
    expect(authServiceErrorResponseSchema.parse(await invalidLoginResponse.json()).code).toBe(
      "INVALID_EMAIL_OR_PASSWORD",
    );
  });

  it("accepts concurrent signups", async () => {
    const instance = await api();
    const responses = await Promise.all([
      signUp(instance, "race-one@ohhike.local"),
      signUp(instance, "race-two@ohhike.local"),
    ]);

    expect(responses.map(({ status }) => status)).toEqual([200, 200]);
    const [userCount] = await instance.database.db.select({ value: count() }).from(user);
    expect(userCount?.value).toBe(2);
  });

  it("creates isolated defaults for two real users", async () => {
    const instance = await api({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const firstSignup = await signUp(instance, "one@ohhike.local");
    const firstCookie = cookieHeader(firstSignup);
    const secondSignup = await signUp(instance, "two@ohhike.local");
    expect(secondSignup.status).toBe(200);
    const firstMe = meResponseSchema.parse(await (await getMe(instance, firstCookie)).json()).data;
    const secondMe = meResponseSchema.parse(
      await (await getMe(instance, cookieHeader(secondSignup))).json(),
    ).data;

    expect(firstMe.user.id).not.toBe(secondMe.user.id);
    expect(firstMe.preferences.timezone).toBe("Europe/Istanbul");
    expect(secondMe.preferences.timezone).toBe("Europe/Istanbul");
    expect(firstMe.capabilities.manageUsers).toBe(false);
    expect(secondMe.capabilities.manageUsers).toBe(false);

    const [userCount] = await instance.database.db.select({ value: count() }).from(user);
    const [preferenceCount] = await instance.database.db
      .select({ value: count() })
      .from(userPreferences);
    expect(userCount?.value).toBe(2);
    expect(preferenceCount?.value).toBe(2);
  });

  it("updates only the authenticated user's validated preferences", async () => {
    const instance = await api({ environment: { DEFAULT_TIMEZONE: "UTC" } });
    const firstSignup = await signUp(instance, "preferences-one@ohhike.local");
    const firstCookie = cookieHeader(firstSignup);
    const secondCookie = cookieHeader(await signUp(instance, "preferences-two@ohhike.local"));

    const updateResponse = await fetch(`${instance.baseUrl}/api/v1/me/preferences`, {
      body: JSON.stringify({ theme: "dark", timezone: "Europe/Istanbul" }),
      headers: { "content-type": "application/json", cookie: firstCookie },
      method: "PATCH",
    });
    expect(updateResponse.status).toBe(200);
    expect(userPreferencesResponseSchema.parse(await updateResponse.json()).data).toEqual({
      theme: "dark",
      timezone: "Europe/Istanbul",
    });

    expect(
      meResponseSchema.parse(await (await getMe(instance, firstCookie)).json()).data.preferences,
    ).toEqual({ theme: "dark", timezone: "Europe/Istanbul" });
    expect(
      meResponseSchema.parse(await (await getMe(instance, secondCookie)).json()).data.preferences,
    ).toEqual({ theme: "system", timezone: "UTC" });

    const invalidResponse = await fetch(`${instance.baseUrl}/api/v1/me/preferences`, {
      body: JSON.stringify({ timezone: "Mars/Olympus" }),
      headers: { "content-type": "application/json", cookie: firstCookie },
      method: "PATCH",
    });
    expect(invalidResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await invalidResponse.json()).error.fieldErrors).toEqual(
      expect.objectContaining({ timezone: "Geçerli bir IANA saat dilimi girin." }),
    );

    const anonymousResponse = await fetch(`${instance.baseUrl}/api/v1/me/preferences`, {
      body: JSON.stringify({ theme: "light" }),
      headers: { "content-type": "application/json" },
      method: "PATCH",
    });
    expect(anonymousResponse.status).toBe(401);
  });

  it("rejects the wrong origin and emits hardened production cookies", async () => {
    const instance = await api({
      environment: {
        BETTER_AUTH_SECRET: "production-like-auth-secret-at-least-32-characters",
        NODE_ENV: "production",
        WEB_ORIGIN: "https://app.ohhike.test",
      },
    });

    const wrongOriginResponse = await fetch(`${instance.baseUrl}/api/auth/sign-up/email`, {
      body: JSON.stringify({ email: "origin@ohhike.local", name: "Origin", password }),
      headers: { "content-type": "application/json", origin: "https://evil.example" },
      method: "POST",
    });
    expect(wrongOriginResponse.status).toBe(403);
    expect(apiErrorResponseSchema.parse(await wrongOriginResponse.json()).error.code).toBe(
      "REQUEST_ORIGIN_NOT_ALLOWED",
    );

    const signupResponse = await signUp(instance, "secure@ohhike.local");
    expect(signupResponse.status).toBe(200);
    const cookies = getSetCookies(signupResponse).join("; ");
    expect(cookies).toContain("HttpOnly");
    expect(cookies).toContain("SameSite=Lax");
    expect(cookies).toContain("Secure");
  });

  it("keeps closed signup policy and behavior consistent", async () => {
    const instance = await api({ environment: { SIGN_UP_ENABLED: "false" } });
    const policyResponse = await fetch(`${instance.baseUrl}/api/v1/auth/policy`);
    expect(authPolicyResponseSchema.parse(await policyResponse.json()).data.signUpEnabled).toBe(
      false,
    );

    const signupResponse = await signUp(instance, "closed@ohhike.local");
    expect(signupResponse.status).toBe(400);
    expect(authServiceErrorResponseSchema.parse(await signupResponse.json()).code).toBe(
      "EMAIL_PASSWORD_SIGN_UP_DISABLED",
    );
  });

  it("lets only configured operators list and create users without creating a session for them", async () => {
    const instance = await api();
    const operatorSignup = await signUp(instance, "operator@ohhike.local", "Operator");
    const operatorCookie = cookieHeader(operatorSignup);
    expect(
      (await createUserAsOperator(instance, operatorCookie, "too-early@ohhike.local")).status,
    ).toBe(403);
    const operator = meResponseSchema.parse(
      await (await getMe(instance, operatorCookie)).json(),
    ).data;
    instance.config.operatorUserIds.push(operator.user.id);
    expect(
      meResponseSchema.parse(await (await getMe(instance, operatorCookie)).json()).data.capabilities
        .manageUsers,
    ).toBe(true);
    const createResponse = await createUserAsOperator(
      instance,
      operatorCookie,
      "member@ohhike.local",
      "Member",
    );

    expect(createResponse.status).toBe(201);
    expect(managedUserResponseSchema.parse(await createResponse.json()).data).toMatchObject({
      email: "member@ohhike.local",
      name: "Member",
    });
    expect(instance.database.sqlite.prepare("SELECT COUNT(*) AS value FROM session").get()).toEqual(
      {
        value: 1,
      },
    );

    const listResponse = await fetch(`${instance.baseUrl}/api/v1/users`, {
      headers: { cookie: operatorCookie },
    });
    expect(listResponse.status).toBe(200);
    expect(managedUserListResponseSchema.parse(await listResponse.json()).data).toHaveLength(2);

    const memberCookie = cookieHeader(await signIn(instance, "member@ohhike.local"));
    const forbiddenResponse = await createUserAsOperator(
      instance,
      memberCookie,
      "forbidden@ohhike.local",
    );
    expect(forbiddenResponse.status).toBe(403);
    expect(apiErrorResponseSchema.parse(await forbiddenResponse.json()).error.code).toBe(
      "USER_MANAGEMENT_FORBIDDEN",
    );

    const duplicateResponse = await createUserAsOperator(
      instance,
      operatorCookie,
      "member@ohhike.local",
    );
    expect(duplicateResponse.status).toBe(409);
    expect(apiErrorResponseSchema.parse(await duplicateResponse.json()).error.fieldErrors).toEqual({
      email: "Bu e-posta adresi zaten kullanılıyor.",
    });
  });
});
