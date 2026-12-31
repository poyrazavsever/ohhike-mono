import { apiErrorResponseSchema, type ApiErrorResponse } from "@ohhike/contracts";
import type { ZodType } from "zod";

export type ApiClientErrorKind = "contract" | "http" | "network" | "timeout";

export class ApiClientError extends Error {
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;
  readonly kind: ApiClientErrorKind;
  readonly requestId?: string;
  readonly status?: number;

  constructor(
    kind: ApiClientErrorKind,
    message: string,
    options?: {
      cause?: unknown;
      code?: string;
      fieldErrors?: Record<string, string>;
      requestId?: string;
      status?: number;
    },
  ) {
    super(message, options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = "ApiClientError";
    this.kind = kind;
    if (options?.code) this.code = options.code;
    if (options?.fieldErrors) this.fieldErrors = options.fieldErrors;
    if (options?.requestId) this.requestId = options.requestId;
    if (options?.status !== undefined) this.status = options.status;
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  timeoutMs?: number;
}

export interface RequestOptions {
  acceptedStatuses?: number[];
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

async function parseErrorResponse(response: Response): Promise<ApiErrorResponse | undefined> {
  try {
    return apiErrorResponseSchema.parse(await response.clone().json());
  } catch {
    return undefined;
  }
}

export class ApiClient {
  readonly baseUrl: string;
  readonly timeoutMs: number;

  constructor({ baseUrl, timeoutMs = 5000 }: ApiClientOptions) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.timeoutMs = timeoutMs;
  }

  private async request<T>(
    method: "DELETE" | "GET" | "PATCH" | "POST",
    path: string,
    schema: ZodType<T> | undefined,
    options: RequestOptions = {},
  ): Promise<T> {
    const controller = new AbortController();
    let timedOut = false;
    const timeout = globalThis.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.timeoutMs);
    const abortFromCaller = () => controller.abort();
    options.signal?.addEventListener("abort", abortFromCaller, { once: true });

    try {
      const headers = new Headers(options.headers);
      if (!headers.has("accept")) headers.set("accept", "application/json");
      if (options.body !== undefined && !headers.has("content-type")) {
        headers.set("content-type", "application/json");
      }
      const response = await fetch(`${this.baseUrl}${path}`, {
        credentials: "include",
        headers,
        method,
        signal: controller.signal,
        ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
      });
      const acceptedStatuses = options.acceptedStatuses ?? (method === "POST" ? [200, 201] : [200]);
      if (!acceptedStatuses.includes(response.status)) {
        const parsedError = await parseErrorResponse(response);
        if (
          response.status === 401 &&
          parsedError?.error.code === "AUTH_REQUIRED" &&
          typeof window !== "undefined"
        ) {
          window.dispatchEvent(new Event("ohhike:session-expired"));
        }
        throw new ApiClientError("http", parsedError?.error.message ?? "API isteği başarısız.", {
          ...(parsedError?.error.code ? { code: parsedError.error.code } : {}),
          ...(parsedError?.error.fieldErrors ? { fieldErrors: parsedError.error.fieldErrors } : {}),
          ...(parsedError?.error.requestId ? { requestId: parsedError.error.requestId } : {}),
          status: response.status,
        });
      }

      if (!schema) return undefined as T;

      try {
        return schema.parse(await response.json());
      } catch (error) {
        throw new ApiClientError("contract", "API yanıtı beklenen sözleşmeyle eşleşmiyor.", {
          cause: error,
          status: response.status,
        });
      }
    } catch (error) {
      if (error instanceof ApiClientError) throw error;
      if (timedOut) {
        throw new ApiClientError("timeout", "API isteği zaman aşımına uğradı.", { cause: error });
      }
      throw new ApiClientError("network", "API servisine ulaşılamıyor.", { cause: error });
    } finally {
      globalThis.clearTimeout(timeout);
      options.signal?.removeEventListener("abort", abortFromCaller);
    }
  }

  async delete(path: string, options: RequestOptions = {}): Promise<void> {
    await this.request("DELETE", path, undefined, { ...options, acceptedStatuses: [204] });
  }

  async get<T>(path: string, schema: ZodType<T>, options: RequestOptions = {}): Promise<T> {
    return this.request("GET", path, schema, options);
  }

  async patch<T>(
    path: string,
    body: unknown,
    schema: ZodType<T>,
    options: RequestOptions = {},
  ): Promise<T> {
    return this.request("PATCH", path, schema, { ...options, body });
  }

  async post<T>(
    path: string,
    body: unknown,
    schema: ZodType<T>,
    options: RequestOptions = {},
  ): Promise<T> {
    return this.request("POST", path, schema, { ...options, body });
  }
}

export const apiClient = new ApiClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
});
