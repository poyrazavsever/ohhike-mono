import { afterEach, describe, expect, it } from "vitest";

import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { createAuthService } from "../../src-mobile/apps/web/src/features/auth/auth-service.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;

afterEach(async () => api?.close());

function cookieHeader(response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const cookies =
    headers.getSetCookie?.() ?? ([response.headers.get("set-cookie")].filter(Boolean) as string[]);
  return cookies.map((cookie) => cookie.split(";", 1)[0]).join("; ");
}

describe("web and API authentication", () => {
  it("completes signup, protected me and logout through real Express and SQLite", async () => {
    api = await startTestApi();
    const client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });
    const authService = createAuthService(client);

    expect((await authService.getAuthPolicy()).signUpEnabled).toBe(true);

    const signupResponse = await fetch(`${api.baseUrl}/api/auth/sign-up/email`, {
      body: JSON.stringify({
        email: "web-integration@ohhike.local",
        name: "Web Integration",
        password: "real-service-password",
      }),
      headers: {
        "content-type": "application/json",
        origin: api.config.webOrigin,
      },
      method: "POST",
    });
    const cookie = cookieHeader(signupResponse);
    const me = await authService.getMe({ headers: { cookie } });

    expect(signupResponse.status).toBe(200);
    expect(me?.user.email).toBe("web-integration@ohhike.local");
    expect(me?.preferences).toEqual({ theme: "system", timezone: "UTC" });

    const logoutResponse = await fetch(`${api.baseUrl}/api/auth/sign-out`, {
      body: "{}",
      headers: {
        "content-type": "application/json",
        cookie,
        origin: api.config.webOrigin,
      },
      method: "POST",
    });

    expect(logoutResponse.status).toBe(200);
    expect(await authService.getMe({ headers: { cookie } })).toBeNull();
  });
});
