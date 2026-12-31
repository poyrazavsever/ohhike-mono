import { z } from "zod";

export const themePreferenceSchema = z.enum(["system", "light", "dark"]);

export const timezonePreferenceSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+)*$/, "Geçerli bir IANA saat dilimi girin.")
  .refine(
    (value) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
      } catch {
        return false;
      }
    },
    { message: "Geçerli bir IANA saat dilimi girin." },
  );

export const userPreferencesSchema = z.object({
  theme: themePreferenceSchema,
  timezone: timezonePreferenceSchema,
});

export const updateUserPreferencesRequestSchema = userPreferencesSchema
  .partial()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Güncellenecek en az bir tercih gönderin.",
        path: ["request"],
      });
    }
  });

export const userPreferencesResponseSchema = z.object({ data: userPreferencesSchema });

export const authUserSchema = z.object({
  email: z.string().email(),
  id: z.string().min(1),
  name: z.string().min(1),
});

export const authSessionSchema = z.object({
  expiresAt: z.iso.datetime(),
  id: z.string().min(1),
});

export const meSchema = z.object({
  capabilities: z.object({
    manageUsers: z.boolean(),
  }),
  preferences: userPreferencesSchema,
  session: authSessionSchema,
  user: authUserSchema,
});

export const meResponseSchema = z.object({ data: meSchema });

export const authPolicySchema = z.object({
  password: z.object({
    maxLength: z.number().int().positive(),
    minLength: z.number().int().positive(),
  }),
  signUpEnabled: z.boolean(),
});

export const authPolicyResponseSchema = z.object({ data: authPolicySchema });

export const managedUserSchema = authUserSchema.extend({
  createdAt: z.iso.datetime(),
});

export const managedUserListResponseSchema = z.object({
  data: z.array(managedUserSchema),
});

export const createManagedUserRequestSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta girin."),
  name: z.string().trim().min(2, "Ad en az 2 karakter olmalı.").max(80),
  password: z.string().min(8, "Parola en az 8 karakter olmalı.").max(128),
});

export const managedUserResponseSchema = z.object({ data: managedUserSchema });

export const authServiceErrorCodeSchema = z.enum([
  "EMAIL_PASSWORD_SIGN_UP_DISABLED",
  "INVALID_EMAIL",
  "INVALID_EMAIL_OR_PASSWORD",
  "INVALID_PASSWORD",
  "PASSWORD_TOO_LONG",
  "PASSWORD_TOO_SHORT",
  "TOO_MANY_REQUESTS",
  "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
]);

export const authServiceErrorResponseSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  status: z.string().min(1).optional(),
  statusCode: z.number().int().optional(),
});

export type AuthPolicy = z.infer<typeof authPolicySchema>;
export type AuthPolicyResponse = z.infer<typeof authPolicyResponseSchema>;
export type AuthServiceErrorCode = z.infer<typeof authServiceErrorCodeSchema>;
export type AuthServiceErrorResponse = z.infer<typeof authServiceErrorResponseSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type CreateManagedUserRequest = z.infer<typeof createManagedUserRequestSchema>;
export type ManagedUser = z.infer<typeof managedUserSchema>;
export type ManagedUserListResponse = z.infer<typeof managedUserListResponseSchema>;
export type ManagedUserResponse = z.infer<typeof managedUserResponseSchema>;
export type Me = z.infer<typeof meSchema>;
export type MeResponse = z.infer<typeof meResponseSchema>;
export type ThemePreference = z.infer<typeof themePreferenceSchema>;
export type UpdateUserPreferencesRequest = z.infer<typeof updateUserPreferencesRequestSchema>;
export type UserPreferences = z.infer<typeof userPreferencesSchema>;
export type UserPreferencesResponse = z.infer<typeof userPreferencesResponseSchema>;
