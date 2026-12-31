import { z } from "zod";

const trustProxySchema = z
  .string()
  .default("false")
  .transform((value, context): boolean | number | string => {
    if (value === "false") return false;
    if (value === "true") return true;
    if (/^\d+$/.test(value)) return Number(value);
    if (["loopback", "linklocal", "uniquelocal"].includes(value)) return value;

    context.addIssue({ code: "custom", message: "Geçersiz TRUST_PROXY değeri." });
    return z.NEVER;
  });

const booleanSchema = z
  .enum(["true", "false"])
  .default("true")
  .transform((value) => value === "true");

const operatorUserIdsSchema = z
  .string()
  .default("")
  .transform((value) =>
    value
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  );

const timezoneSchema = z
  .string()
  .min(1)
  .max(100)
  .refine(
    (value) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
      } catch {
        return false;
      }
    },
    { message: "DEFAULT_TIMEZONE geçerli bir IANA saat dilimi olmalı." },
  );

const localDevelopmentAuthSecret = "ohhike-local-development-secret-key";

const environmentSchema = z
  .object({
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BODY_LIMIT: z
      .string()
      .regex(/^\d+(?:b|kb|mb)$/i)
      .default("64kb"),
    DATABASE_PATH: z.string().min(1).default("./data/ohhike.sqlite"),
    DEFAULT_TIMEZONE: timezoneSchema.default("UTC"),
    HOST: z.string().min(1).default("127.0.0.1"),
    LOG_LEVEL: z.enum(["silent", "error", "warn", "info"]).default("info"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    OPERATOR_USER_IDS: operatorUserIdsSchema,
    PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
    RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(100_000).default(300),
    RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().min(1).max(3600).default(60),
    SIGN_UP_ENABLED: booleanSchema,
    TRUST_PROXY: trustProxySchema,
    WEB_ORIGIN: z
      .url()
      .refine((url) => url.startsWith("http://") || url.startsWith("https://"), {
        message: "WEB_ORIGIN http veya https olmalı.",
      })
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && !value.WEB_ORIGIN) {
      context.addIssue({
        code: "custom",
        message: "Production ortamında WEB_ORIGIN zorunludur.",
        path: ["WEB_ORIGIN"],
      });
    }
    if (value.NODE_ENV === "production" && !value.BETTER_AUTH_SECRET) {
      context.addIssue({
        code: "custom",
        message: "Production ortamında BETTER_AUTH_SECRET zorunludur.",
        path: ["BETTER_AUTH_SECRET"],
      });
    }
    if (
      value.NODE_ENV === "production" &&
      value.BETTER_AUTH_SECRET?.toLowerCase().includes("replace-this")
    ) {
      context.addIssue({
        code: "custom",
        message: "Production auth secret örnek placeholder olamaz.",
        path: ["BETTER_AUTH_SECRET"],
      });
    }
    if (value.NODE_ENV === "production" && value.WEB_ORIGIN) {
      const origin = new URL(value.WEB_ORIGIN);
      const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
      if (origin.protocol !== "https:" && !isLoopback) {
        context.addIssue({
          code: "custom",
          message: "Public production WEB_ORIGIN HTTPS olmalı.",
          path: ["WEB_ORIGIN"],
        });
      }
    }
  });

export interface AppConfig {
  authSecureCookies: boolean;
  betterAuthSecret: string;
  betterAuthUrl: string;
  bodyLimit: string;
  databasePath: string;
  defaultTimezone: string;
  host: string;
  logLevel: "silent" | "error" | "warn" | "info";
  nodeEnv: "development" | "test" | "production";
  operatorUserIds: string[];
  port: number;
  rateLimitEnabled: boolean;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  signUpEnabled: boolean;
  trustProxy: boolean | number | string;
  webOrigin: string;
}

export function parseEnvironment(source: NodeJS.ProcessEnv): AppConfig {
  const parsed = environmentSchema.parse(source);

  return {
    authSecureCookies: parsed.NODE_ENV === "production",
    betterAuthSecret: parsed.BETTER_AUTH_SECRET ?? localDevelopmentAuthSecret,
    betterAuthUrl: parsed.WEB_ORIGIN ?? "http://127.0.0.1:5173",
    bodyLimit: parsed.BODY_LIMIT,
    databasePath: parsed.DATABASE_PATH,
    defaultTimezone: parsed.DEFAULT_TIMEZONE,
    host: parsed.HOST,
    logLevel: parsed.LOG_LEVEL,
    nodeEnv: parsed.NODE_ENV,
    operatorUserIds: parsed.OPERATOR_USER_IDS,
    port: parsed.PORT,
    rateLimitEnabled: parsed.NODE_ENV === "production",
    rateLimitMax: parsed.RATE_LIMIT_MAX,
    rateLimitWindowMs: parsed.RATE_LIMIT_WINDOW_SECONDS * 1000,
    signUpEnabled: parsed.SIGN_UP_ENABLED,
    trustProxy: parsed.TRUST_PROXY,
    webOrigin: parsed.WEB_ORIGIN ?? "http://127.0.0.1:5173",
  };
}
