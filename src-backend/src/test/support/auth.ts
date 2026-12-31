import type { TestApi } from "./test-api.js";

const defaultPassword = "movement-is-good-2026";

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
  const response = await fetch(`${instance.baseUrl}/api/auth/sign-up/email`, {
    body: JSON.stringify(credentials),
    headers: {
      "content-type": "application/json",
      origin: instance.config.webOrigin,
    },
    method: "POST",
  });
  if (response.status !== 200) {
    throw new Error(`Test kullanıcısı oluşturulamadı: ${response.status} ${await response.text()}`);
  }

  return { cookie: cookieHeader(response), response };
}
