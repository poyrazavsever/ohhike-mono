import { z } from "zod";

export const OHHIKE_API_VERSION = "0.1.0";
export const OHHIKE_MIN_CLIENT_VERSION = "0.1.0";
export const OHHIKE_WEB_CLIENT_VERSION = "0.1.0";

export const semanticVersionSchema = z
  .string()
  .regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "Geçerli bir semantik sürüm olmalı.");
export const isoTimestampSchema = z.string().datetime({ offset: true });
export const clientKindSchema = z.enum(["web", "mobile"]);

export const systemHealthSchema = z.object({
  apiVersion: semanticVersionSchema,
  requestId: z.string().min(1),
  service: z.literal("ohhike-api"),
  status: z.literal("ok"),
  timestamp: isoTimestampSchema,
});

export const systemHealthResponseSchema = z.object({
  data: systemHealthSchema,
});

const readyChecksSchema = z.object({
  database: z.literal("up"),
  expectedSchemaVersion: z.number().int().nonnegative(),
  migrations: z.literal("applied"),
  schemaVersion: z.number().int().nonnegative(),
});

const notReadyChecksSchema = z.object({
  database: z.enum(["up", "down"]),
  expectedSchemaVersion: z.number().int().nonnegative(),
  migrations: z.enum(["applied", "incompatible", "pending", "unknown"]),
  schemaVersion: z.number().int().nonnegative().nullable(),
});

export const systemReadinessSchema = z.discriminatedUnion("status", [
  z.object({
    checks: readyChecksSchema,
    requestId: z.string().min(1),
    status: z.literal("ready"),
    timestamp: isoTimestampSchema,
  }),
  z.object({
    checks: notReadyChecksSchema,
    requestId: z.string().min(1),
    status: z.literal("not_ready"),
    timestamp: isoTimestampSchema,
  }),
]);

export const systemReadinessResponseSchema = z.object({
  data: systemReadinessSchema,
});

export const systemCompatibilityQuerySchema = z.object({
  client: clientKindSchema,
  clientVersion: semanticVersionSchema,
});

export const systemCompatibilitySchema = z.object({
  apiVersion: semanticVersionSchema,
  client: clientKindSchema,
  clientVersion: semanticVersionSchema,
  minimumClientVersion: semanticVersionSchema,
  requestId: z.string().min(1),
  status: z.enum(["compatible", "unsupported"]),
  timestamp: isoTimestampSchema,
});

export const systemCompatibilityResponseSchema = z.object({
  data: systemCompatibilitySchema,
});

export type ClientKind = z.infer<typeof clientKindSchema>;
export type SystemCompatibility = z.infer<typeof systemCompatibilitySchema>;
export type SystemCompatibilityQuery = z.infer<typeof systemCompatibilityQuerySchema>;
export type SystemCompatibilityResponse = z.infer<typeof systemCompatibilityResponseSchema>;
export type SystemHealth = z.infer<typeof systemHealthSchema>;
export type SystemHealthResponse = z.infer<typeof systemHealthResponseSchema>;
export type SystemReadiness = z.infer<typeof systemReadinessSchema>;
export type SystemReadinessResponse = z.infer<typeof systemReadinessResponseSchema>;
