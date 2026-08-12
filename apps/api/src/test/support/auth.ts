import type { TestApi } from "./test-api.js";

const defaultPassword = "movement-is-good-2026";
const ownerCookies = new WeakMap<TestApi, string>();

export function getSetCookies(response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  return (
    headers.getSetCookie?.() ?? ([response.headers.get("set-cookie")].filter(Boolean) as string[])
  );
}

export function cookieHeader(response: Response) {
  return getSetCookies(response)
    .map((cookie) => cookie.split(";", 1)[0])
    .filter(Boolean)
    .join("; ");
}

export async function createTestUser(
  instance: TestApi,
  options: { email: string; name?: string; password?: string },
) {
  const credentials = {
    email: options.email,
    name: options.name ?? "Ohhike User",
    password: options.password ?? defaultPassword,
  };
  const ownerCookie = ownerCookies.get(instance);
  const response = await fetch(
    `${instance.baseUrl}${ownerCookie ? "/api/v1/users" : "/api/auth/sign-up/email"}`,
    {
      body: JSON.stringify({
        ...credentials,
      }),
      headers: {
        "content-type": "application/json",
        ...(ownerCookie ? { cookie: ownerCookie } : {}),
        origin: instance.config.webOrigin,
      },
      method: "POST",
    },
  );

  if (response.status !== (ownerCookie ? 201 : 200)) {
    throw new Error(`Test kullanıcısı oluşturulamadı: ${response.status} ${await response.text()}`);
  }

  if (!ownerCookie) {
    const cookie = cookieHeader(response);
    ownerCookies.set(instance, cookie);
    return { cookie, response };
  }

  const loginResponse = await fetch(`${instance.baseUrl}/api/auth/sign-in/email`, {
    body: JSON.stringify({ email: credentials.email, password: credentials.password }),
    headers: {
      "content-type": "application/json",
      origin: instance.config.webOrigin,
    },
    method: "POST",
  });
  if (loginResponse.status !== 200) {
    throw new Error(`Test kullanıcısı oturum açamadı: ${loginResponse.status}`);
  }

  return {
    cookie: cookieHeader(loginResponse),
    response,
  };
}
