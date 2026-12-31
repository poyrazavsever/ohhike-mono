import type { CreateManagedUserRequest, ManagedUser } from "@ohhike/contracts";
import { asc, eq } from "drizzle-orm";

import type { DatabaseResources } from "../db/client.js";
import { session, user } from "../db/schema.js";
import { HttpError } from "../http/errors.js";
import type { OhhikeAuth } from "./auth.js";
import { ensureUserPreferences } from "./preferences.js";

export async function getInstanceOwnerId(database: DatabaseResources): Promise<string | null> {
  const [owner] = await database.db
    .select({ id: user.id })
    .from(user)
    .orderBy(asc(user.createdAt), asc(user.id))
    .limit(1);
  return owner?.id ?? null;
}

export async function canManageUsers(
  database: DatabaseResources,
  userId: string,
): Promise<boolean> {
  return (await getInstanceOwnerId(database)) === userId;
}

export async function requireUserManager(database: DatabaseResources, userId: string) {
  if (!(await canManageUsers(database, userId))) {
    throw new HttpError(
      403,
      "USER_MANAGEMENT_FORBIDDEN",
      "Bu instance'da kullanıcı yönetimi yalnızca hesap sahibine açıktır.",
    );
  }
}

export async function listManagedUsers(database: DatabaseResources): Promise<ManagedUser[]> {
  const rows = await database.db
    .select({ createdAt: user.createdAt, email: user.email, id: user.id, name: user.name })
    .from(user)
    .orderBy(asc(user.createdAt), asc(user.id));

  return rows.map((row) => ({
    createdAt: row.createdAt.toISOString(),
    email: row.email,
    id: row.id,
    name: row.name,
  }));
}

export async function createManagedUser(options: {
  auth: OhhikeAuth;
  database: DatabaseResources;
  defaultTimezone: string;
  input: CreateManagedUserRequest;
}): Promise<ManagedUser> {
  const email = options.input.email.toLowerCase();
  const [existingUser] = await options.database.db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (existingUser) {
    throw new HttpError(409, "USER_EMAIL_ALREADY_EXISTS", "Bu e-posta adresi zaten kullanılıyor.", {
      fieldErrors: { email: "Bu e-posta adresi zaten kullanılıyor." },
    });
  }

  try {
    const result = await options.auth.api.signUpEmail({
      body: {
        email,
        name: options.input.name,
        password: options.input.password,
      },
    });

    if (result.token) {
      await options.database.db.delete(session).where(eq(session.token, result.token));
    }
    await ensureUserPreferences(options.database, result.user.id, options.defaultTimezone);

    return {
      createdAt: result.user.createdAt.toISOString(),
      email: result.user.email,
      id: result.user.id,
      name: result.user.name,
    };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    const errorCode =
      typeof error === "object" && error !== null && "body" in error
        ? (error.body as { code?: unknown }).code
        : undefined;
    if (errorCode === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
      throw new HttpError(
        409,
        "USER_EMAIL_ALREADY_EXISTS",
        "Bu e-posta adresi zaten kullanılıyor.",
        { cause: error, fieldErrors: { email: "Bu e-posta adresi zaten kullanılıyor." } },
      );
    }
    throw new HttpError(400, "USER_CREATE_FAILED", "Kullanıcı oluşturulamadı.", {
      cause: error,
    });
  }
}
