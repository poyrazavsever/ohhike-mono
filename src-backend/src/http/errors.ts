export class HttpError extends Error {
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;
  readonly status: number;

  constructor(
    status: number,
    code: string,
    message: string,
    options?: { cause?: unknown; fieldErrors?: Record<string, string> },
  ) {
    super(message, options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    if (options?.fieldErrors) this.fieldErrors = options.fieldErrors;
  }
}

export class CorsOriginError extends HttpError {
  constructor() {
    super(403, "REQUEST_ORIGIN_NOT_ALLOWED", "İstek origin değerine izin verilmiyor.");
    this.name = "CorsOriginError";
  }
}
